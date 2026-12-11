const express = require('express');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const authenticateToken = require('../src/middlewares/authenticateToken');
const authorizeRoles = require('../src/middlewares/authorizeRoles');
const errorHandler = require('../src/middlewares/errorHandler');

const jwtSecret = 'test-secret-with-more-than-thirty-two-characters';

function createApp(...middleware) {
  const app = express();
  app.get('/private', ...middleware, (request, response) => {
    response.json({ user: request.user || null });
  });
  app.use(errorHandler);
  return app;
}

function createToken(role = 'user', expiresIn = '1h') {
  return jwt.sign({ role }, jwtSecret, {
    algorithm: 'HS256',
    subject: '507f1f77bcf86cd799439011',
    expiresIn
  });
}

describe('authentication and role middleware', () => {
  let logError;

  beforeEach(() => {
    process.env.JWT_SECRET = jwtSecret;
    logError = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    logError.mockRestore();
  });

  test('rejects missing and invalid bearer tokens', async () => {
    const app = createApp(authenticateToken);

    await request(app).get('/private').expect(401, { error: 'Authentication required' });
    await request(app)
      .get('/private')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401, { error: 'Authentication required' });
  });

  test('attaches verified token claims to the request', async () => {
    const app = createApp(authenticateToken);

    await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${createToken('technician')}`)
      .expect(200, {
        user: { id: '507f1f77bcf86cd799439011', role: 'technician' }
      });
  });

  test('rejects expired tokens', async () => {
    const app = createApp(authenticateToken);

    await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${createToken('user', '-1s')}`)
      .expect(401, { error: 'Authentication required' });
  });

  test('rejects tokens with roles outside the supported set', async () => {
    const app = createApp(authenticateToken);

    await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${createToken('superadmin')}`)
      .expect(401, { error: 'Authentication required' });
  });

  test('enforces the required role', async () => {
    const app = createApp(authenticateToken, authorizeRoles('admin'));

    await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${createToken('user')}`)
      .expect(403, { error: 'Insufficient permissions' });
    await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${createToken('admin')}`)
      .expect(200);
  });

  test('rejects role guard access when no authenticated user is present', async () => {
    const app = createApp(authorizeRoles('admin'));

    await request(app).get('/private').expect(401, { error: 'Authentication required' });
  });
});

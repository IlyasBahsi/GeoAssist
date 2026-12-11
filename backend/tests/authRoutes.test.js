const request = require('supertest');
const app = require('../src/app');
const authService = require('../src/services/authService');

describe('authentication routes', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('registers a user and returns a token', async () => {
    jest.spyOn(authService, 'register').mockResolvedValue({
      token: 'signed-token',
      user: { id: 'user-id', email: 'user@example.com', role: 'user' }
    });

    await request(app)
      .post('/api/auth/register')
      .send({ email: 'user@example.com', password: 'secure-password' })
      .expect(201, {
        token: 'signed-token',
        user: { id: 'user-id', email: 'user@example.com', role: 'user' }
      });
  });

  test('logs in and forwards authentication errors to the error handler', async () => {
    jest.spyOn(authService, 'login').mockRejectedValue(
      Object.assign(new Error('Invalid email or password'), { statusCode: 401 })
    );

    await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@example.com', password: 'wrong-password' })
      .expect(401, { error: 'Invalid email or password' });
  });
});

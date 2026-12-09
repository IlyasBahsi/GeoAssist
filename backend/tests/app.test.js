const express = require('express');
const request = require('supertest');
const app = require('../src/app');
const errorHandler = require('../src/middlewares/errorHandler');

describe('API application', () => {
  test('returns a healthy status', async () => {
    await request(app)
      .get('/api/health')
      .expect(200, { status: 'ok' });
  });

  test('handles unknown routes through the centralized error handler', async () => {
    const logError = jest.spyOn(console, 'error').mockImplementation(() => {});

    try {
      await request(app)
        .get('/api/missing')
        .expect(404, { error: 'Not found' });
    } finally {
      logError.mockRestore();
    }
  });

  test('does not expose internal errors to clients', async () => {
    const failingApp = express();
    const logError = jest.spyOn(console, 'error').mockImplementation(() => {});
    failingApp.get('/failure', (_request, _response, next) => {
      next(new Error('database credentials must stay private'));
    });
    failingApp.use(errorHandler);

    try {
      await request(failingApp)
        .get('/failure')
        .expect(500, { error: 'Internal server error' });
    } finally {
      logError.mockRestore();
    }
  });
});

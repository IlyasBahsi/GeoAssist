const authService = require('../services/authService');

function createAuthError() {
  const error = new Error('Authentication required');
  error.statusCode = 401;
  return error;
}

function authenticateToken(request, _response, next) {
  const authorization = request.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    return next(createAuthError());
  }

  try {
    const payload = authService.verifyAccessToken(match[1]);
    request.user = { id: payload.sub, role: payload.role };
    return next();
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError' ||
      error.name === 'NotBeforeError'
    ) {
      return next(createAuthError());
    }
    return next(error);
  }
}

module.exports = authenticateToken;

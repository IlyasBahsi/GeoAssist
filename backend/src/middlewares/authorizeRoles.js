const roles = require('../constants/roles');

function authorizeRoles(...allowedRoles) {
  if (!allowedRoles.length || allowedRoles.some((role) => !roles.includes(role))) {
    throw new TypeError('authorizeRoles requires one or more valid roles');
  }

  return function roleGuard(request, _response, next) {
    if (!request.user) {
      const error = new Error('Authentication required');
      error.statusCode = 401;
      return next(error);
    }

    if (!allowedRoles.includes(request.user.role)) {
      const error = new Error('Insufficient permissions');
      error.statusCode = 403;
      return next(error);
    }

    return next();
  };
}

module.exports = authorizeRoles;

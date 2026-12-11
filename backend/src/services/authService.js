const jwt = require('jsonwebtoken');
const User = require('../models/User');
const roles = require('../constants/roles');

function createAuthError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim() || Buffer.byteLength(secret) < 32) {
    throw createAuthError('JWT_SECRET must be set to at least 32 characters', 500);
  }

  return secret;
}

function validateCredentials(email, password) {
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    throw createAuthError('Email and password are required', 400);
  }
}

function createAccessToken(user, secret = getJwtSecret()) {
  const subject = String(user._id || user.id || '');
  if (!subject || !roles.includes(user.role)) {
    throw createAuthError('Cannot create an access token for this user', 500);
  }

  return jwt.sign(
    { role: user.role },
    secret,
    {
      algorithm: 'HS256',
      subject,
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    }
  );
}

function verifyAccessToken(token) {
  const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !payload.sub ||
    !roles.includes(payload.role)
  ) {
    throw new jwt.JsonWebTokenError('Invalid token payload');
  }

  return payload;
}

function getCredentials(credentials) {
  if (!credentials || typeof credentials !== 'object' || Array.isArray(credentials)) {
    return {};
  }
  return credentials;
}

async function register(credentials) {
  const { email, password } = getCredentials(credentials);
  validateCredentials(email, password);

  const user = new User({ email, password });
  try {
    await user.validate();
  } catch (error) {
    if (error.name === 'ValidationError') {
      throw createAuthError('Invalid registration data', 400);
    }
    throw error;
  }

  const secret = getJwtSecret();
  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000) {
      throw createAuthError('An account with this email already exists', 409);
    }
    if (error.name === 'ValidationError') {
      throw createAuthError('Invalid registration data', 400);
    }
    throw error;
  }

  return { token: createAccessToken(user, secret), user: user.toJSON() };
}

async function login(credentials) {
  const { email, password } = getCredentials(credentials);
  validateCredentials(email, password);
  const secret = getJwtSecret();
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw createAuthError('Invalid email or password', 401);
  }

  return { token: createAccessToken(user, secret), user: user.toJSON() };
}

module.exports = {
  createAccessToken,
  login,
  register,
  verifyAccessToken
};

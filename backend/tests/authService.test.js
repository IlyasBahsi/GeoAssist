const User = require('../src/models/User');
const authService = require('../src/services/authService');

const jwtSecret = 'test-secret-with-more-than-thirty-two-characters';

describe('authService', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = jwtSecret;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('registers a user without accepting a client-supplied role', async () => {
    const save = jest.spyOn(User.prototype, 'save').mockImplementation(async function () {
      return this;
    });

    const result = await authService.register({
      email: '  USER@example.com ',
      password: 'secure-password',
      role: 'admin'
    });

    expect(save).toHaveBeenCalledTimes(1);
    expect(result.user.email).toBe('user@example.com');
    expect(result.user.role).toBe('user');
    expect(result.user).not.toHaveProperty('password');
    expect(authService.verifyAccessToken(result.token).role).toBe('user');
  });

  test('returns a conflict for a duplicate email', async () => {
    jest.spyOn(User.prototype, 'save').mockRejectedValue({
      code: 11000,
      keyPattern: { email: 1 }
    });

    await expect(
      authService.register({ email: 'user@example.com', password: 'secure-password' })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  test('rejects non-object credential payloads as bad requests', async () => {
    await expect(authService.register(null)).rejects.toMatchObject({ statusCode: 400 });
    await expect(authService.login(null)).rejects.toMatchObject({ statusCode: 400 });
  });

  test('authenticates with a normalized email and valid password', async () => {
    const user = new User({ email: 'user@example.com', password: 'secure-password' });
    await User.schema.s.hooks.execPre('save', user, []);
    const select = jest.fn().mockResolvedValue(user);
    const findOne = jest.spyOn(User, 'findOne').mockReturnValue({ select });

    const result = await authService.login({
      email: ' USER@example.com ',
      password: 'secure-password'
    });

    expect(findOne).toHaveBeenCalledWith({ email: 'user@example.com' });
    expect(select).toHaveBeenCalledWith('+password');
    expect(result.user).not.toHaveProperty('password');
    expect(authService.verifyAccessToken(result.token).sub).toBe(String(user._id));
  });

  test('rejects invalid credentials with the same unauthorized response', async () => {
    const select = jest.fn().mockResolvedValue(null);
    jest.spyOn(User, 'findOne').mockReturnValue({ select });

    await expect(
      authService.login({ email: 'user@example.com', password: 'wrong-password' })
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Invalid email or password'
    });
  });

  test('requires a JWT secret before saving a new user', async () => {
    delete process.env.JWT_SECRET;
    const save = jest.spyOn(User.prototype, 'save');

    await expect(
      authService.register({ email: 'user@example.com', password: 'secure-password' })
    ).rejects.toMatchObject({ statusCode: 500 });
    expect(save).not.toHaveBeenCalled();
  });
});

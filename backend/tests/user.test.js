const User = require('../src/models/User');

describe('User model', () => {
  test('normalizes email and applies default role and availability', async () => {
    const user = new User({
      email: '  TECH@example.com ',
      password: 'secure-password'
    });

    expect(user.email).toBe('tech@example.com');
    expect(user.role).toBe('user');
    expect(user.isAvailable).toBe(false);
    await expect(user.validate()).resolves.toBeUndefined();
  });

  test('requires a valid GeoJSON Point for a technician location', async () => {
    const user = new User({
      email: 'tech@example.com',
      password: 'secure-password',
      role: 'technician',
      isAvailable: true,
      location: { type: 'Point', coordinates: [-122.4, 37.8] }
    });

    await expect(user.validate()).resolves.toBeUndefined();

    user.location.coordinates = [-122.4, 95];
    await expect(user.validate()).rejects.toMatchObject({
      errors: { 'location.coordinates': expect.anything() }
    });
  });

  test('hashes modified passwords and compares them without serializing them', async () => {
    const user = new User({
      email: 'tech@example.com',
      password: 'secure-password'
    });

    await User.schema.s.hooks.execPre('save', user, []);

    expect(user.password).toMatch(/^scrypt\$[a-f0-9]+\$[a-f0-9]+$/);
    await expect(user.comparePassword('secure-password')).resolves.toBe(true);
    await expect(user.comparePassword('wrong-password')).resolves.toBe(false);
    expect(user.toJSON()).not.toHaveProperty('password');
  });

  test('declares unique email and geospatial indexes', () => {
    expect(User.schema.path('email').options.unique).toBe(true);
    expect(User.schema.indexes()).toContainEqual([{ location: '2dsphere' }, {}]);
  });
});

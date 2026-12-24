// Unit tests: account rules, with a fake user repository.
const AuthService = require('../../src/services/AuthService');

const valid = { fullName: 'Sara', email: 'sara@student.example.edu', password: 'password123', role: 'STUDENT' };

function serviceWith(existingUser = null) {
  const users = {
    findByEmail: jest.fn().mockResolvedValue(existingUser),
    create: jest.fn(async (user) => ({ id: 1, ...user })),
  };
  const service = new AuthService({
    users,
    jwtSecret: 'test',
    studentEmailDomain: 'student.example.edu',
    staffEmailDomain: 'example.edu',
  });
  return { users, service };
}

test('NFR-03: only the hash of the password is saved', async () => {
  const { users, service } = serviceWith();
  await service.register(valid);
  const saved = users.create.mock.calls[0][0];
  expect(saved.passwordHash).toMatch(/^\$2/);
  expect(JSON.stringify(saved)).not.toContain('password123');
});

test.each([
  ['a non-university email', { email: 'sara@gmail.com' }, 'INVALID_EMAIL'],
  ['a student email for a Staff account', { role: 'STAFF' }, 'INVALID_EMAIL'],
  ['a 7 character password', { password: '1234567' }, 'WEAK_PASSWORD'],
  ['an empty name', { fullName: '  ' }, 'INVALID_NAME'],
  ['registering as ADMIN', { role: 'ADMIN' }, 'INVALID_ROLE'],
])('register refuses %s', async (_name, change, code) => {
  const { service } = serviceWith();
  await expect(service.register({ ...valid, ...change })).rejects.toMatchObject({ status: 400, code });
});

test('register refuses an email that is already used', async () => {
  const { service } = serviceWith({ id: 5 });
  await expect(service.register(valid)).rejects.toMatchObject({ status: 409, code: 'EMAIL_EXISTS' });
});

test('a token signed with another secret is refused', () => {
  const forged = require('jsonwebtoken').sign({ role: 'ADMIN' }, 'wrong-secret', { subject: '1' });
  expect(() => serviceWith().service.verifyToken(forged)).toThrow('Please log in');
});

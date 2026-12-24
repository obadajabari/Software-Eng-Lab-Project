// Integration tests: register, login and protected addresses, with a real database.
const request = require('supertest');
const { app, loginAs, cleanUp } = require('./helpers');

afterAll(cleanUp);

const student = {
  fullName: 'Sara Ahmad',
  email: `it-${Date.now()}-sara@student.example.edu`,
  password: 'password123',
  role: 'STUDENT',
};

test('register, then log in and receive a working token', async () => {
  const registered = await request(app).post('/api/auth/register').send(student);
  expect(registered.status).toBe(201);
  expect(registered.body).toEqual({ id: expect.any(Number), email: student.email, role: 'STUDENT' });

  const again = await request(app).post('/api/auth/register').send(student);
  expect(again.status).toBe(409);

  const login = await request(app).post('/api/auth/login').send(student);
  expect(login.status).toBe(200);
  expect(login.body.user.role).toBe('STUDENT');

  const logout = await request(app).post('/api/auth/logout').set('Authorization', `Bearer ${login.body.token}`);
  expect(logout.status).toBe(204);
});

test('a wrong password and an unknown email give the same 401', async () => {
  const wrong = await request(app).post('/api/auth/login').send({ email: student.email, password: 'nope' });
  const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@example.edu', password: 'nope' });
  expect(wrong.status).toBe(401);
  expect(unknown.status).toBe(401);
  expect(wrong.body).toEqual(unknown.body);
});

test.each([
  ['post', '/api/auth/logout'],
  ['get', '/api/slots'],
  ['get', '/api/slots/mine'],
  ['get', '/api/areas'],
  ['post', '/api/slots/1/occupy'],
  ['get', '/api/admin/dashboard'],
  ['post', '/api/admin/slots'],
])('NFR-04: %s %s without a token returns 401', async (method, url) => {
  const res = await request(app)[method](url);
  expect(res.status).toBe(401);
});

test('FR-03: students and staff get 403 on every admin endpoint', async () => {
  for (const role of ['STUDENT', 'STAFF']) {
    const user = await loginAs(role);
    const answers = await Promise.all([
      user.get('/api/admin/dashboard'),
      user.post('/api/admin/slots', {}),
      user.put('/api/admin/slots/1', {}),
      user.delete('/api/admin/slots/1'),
      user.patch('/api/admin/slots/1/status', {}),
    ]);
    expect(answers.every((res) => res.status === 403)).toBe(true);
  }
});

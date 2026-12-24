// Integration tests: the API is running and answers errors correctly.
const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/config/prisma');

afterAll(() => prisma.$disconnect());

test('GET /api/health answers ok when the database is reachable', async () => {
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});

test('an unknown endpoint returns 404 in the shared error shape', async () => {
  const res = await request(app).get('/api/nothing-here');
  expect(res.status).toBe(404);
  expect(res.body.error.code).toBe('NOT_FOUND');
});

test('a broken JSON body returns 400', async () => {
  const res = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{oops');
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('INVALID_JSON');
});

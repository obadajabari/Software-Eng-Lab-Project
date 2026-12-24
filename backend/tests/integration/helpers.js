// Shared tools for the integration tests: log in as a role, create an area, clean up.
const bcrypt = require('bcryptjs');
const request = require('supertest');
const app = require('../../src/app');
const prisma = require('../../src/config/prisma');

const PASSWORD = 'password123';
let counter = 0;

async function loginAs(role) {
  const email = `it-${Date.now()}-${counter++}@example.edu`;
  await prisma.user.create({
    data: { fullName: 'Test User', email, role, passwordHash: await bcrypt.hash(PASSWORD, 4) },
  });
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  const send = (method) => (url, body) =>
    request(app)[method](url).set('Authorization', `Bearer ${res.body.token}`).send(body);
  return { get: send('get'), post: send('post'), put: send('put'), patch: send('patch'), delete: send('delete') };
}

function createArea() {
  return prisma.parkingArea.create({ data: { name: `it-${Date.now()}-${counter++}` } });
}

async function cleanUp() {
  const mine = { startsWith: 'it-' };
  await prisma.slotEvent.deleteMany({ where: { user: { email: mine } } });
  await prisma.parkingSlot.deleteMany({ where: { area: { name: mine } } });
  await prisma.parkingArea.deleteMany({ where: { name: mine } });
  await prisma.user.deleteMany({ where: { email: mine } });
  await prisma.$disconnect();
}

module.exports = { app, prisma, loginAs, createArea, cleanUp };

// Integration tests: what drivers can do with slots, with a real database.
const { prisma, loginAs, createArea, cleanUp } = require('./helpers');

let area;
let student;

beforeAll(async () => {
  [area, student] = await Promise.all([createArea(), loginAs('STUDENT')]);
});
afterEach(() => prisma.parkingSlot.deleteMany({ where: { areaId: area.id } }));
afterAll(cleanUp);

const addSlot = (slotNumber, data = {}) =>
  prisma.parkingSlot.create({ data: { areaId: area.id, slotNumber, designation: 'STUDENT', ...data } });

test('FR-04: the list shows each slot with its area, designation and status', async () => {
  const { id } = await addSlot('T-1');
  const { body } = await student.get('/api/slots');
  expect(body.find((slot) => slot.id === id)).toEqual({
    id,
    slotNumber: 'T-1',
    areaId: area.id,
    areaName: area.name,
    designation: 'STUDENT',
    status: 'AVAILABLE',
    occupiedByMe: false,
  });
});

test('FR-05: filter by area and status', async () => {
  await addSlot('T-1', { status: 'OCCUPIED' });
  await addSlot('T-2');

  const free = await student.get(`/api/slots?areaId=${area.id}&status=AVAILABLE`);
  expect(free.body.map((s) => s.slotNumber)).toEqual(['T-2']);
  expect((await student.get('/api/slots?status=BROKEN')).status).toBe(400);
  expect((await student.get('/api/slots?areaId=abc')).status).toBe(400);
});

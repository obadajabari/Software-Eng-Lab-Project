// Integration tests: rules that the database itself enforces.
const prisma = require('../../src/config/prisma');

const suffix = Date.now();
let area;
let user;

beforeAll(async () => {
  area = await prisma.parkingArea.create({ data: { name: `Test area ${suffix}` } });
  user = await prisma.user.create({
    data: { fullName: 'Test', email: `test${suffix}@example.edu`, passwordHash: 'x', role: 'STUDENT' },
  });
});

afterEach(async () => {
  await prisma.slotEvent.deleteMany({ where: { userId: user.id } });
  await prisma.parkingSlot.deleteMany({ where: { areaId: area.id } });
});

afterAll(async () => {
  await prisma.user.delete({ where: { id: user.id } });
  await prisma.parkingArea.delete({ where: { id: area.id } });
  await prisma.$disconnect();
});

const addSlot = (slotNumber, extra = {}) =>
  prisma.parkingSlot.create({ data: { areaId: area.id, slotNumber, designation: 'STUDENT', ...extra } });

test('BR-05: a new slot starts Available', async () => {
  const slot = await addSlot('T-1');
  expect(slot.status).toBe('AVAILABLE');
});

test('BR-07: a user cannot hold two slots', async () => {
  await addSlot('T-1', { status: 'OCCUPIED', occupiedBy: user.id });
  await expect(addSlot('T-2', { status: 'OCCUPIED', occupiedBy: user.id })).rejects.toMatchObject({ code: 'P2002' });
});

test('BR-11: a slot number cannot repeat inside one area', async () => {
  await addSlot('T-1');
  await expect(addSlot('T-1')).rejects.toMatchObject({ code: 'P2002' });
});

test('removing a slot keeps its history', async () => {
  const slot = await addSlot('T-1');
  const event = await prisma.slotEvent.create({ data: { slotId: slot.id, userId: user.id, action: 'ADD' } });
  await prisma.parkingSlot.delete({ where: { id: slot.id } });

  const kept = await prisma.slotEvent.findUnique({ where: { id: event.id } });
  expect(kept.slotId).toBeNull();
});

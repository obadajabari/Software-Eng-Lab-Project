// Integration tests: what drivers can do with slots, with a real database.
const { prisma, loginAs, createArea, cleanUp } = require('./helpers');

let area;
let student;

beforeAll(async () => {
  [area, student] = await Promise.all([createArea(), loginAs('STUDENT')]);
});
afterEach(() => prisma.parkingSlot.deleteMany({ where: { areaId: area.id } }));
afterAll(cleanUp);

const addSlot = (slotNumber) =>
  prisma.parkingSlot.create({ data: { areaId: area.id, slotNumber, designation: 'STUDENT' } });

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

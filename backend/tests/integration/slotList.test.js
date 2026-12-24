// Integration test: every slot in the list has all the fields the website shows.
const { prisma, loginAs, createArea, cleanUp } = require('./helpers');

afterAll(cleanUp);

test('FR-04: the list shows each slot with its area, designation and status', async () => {
  const [area, student] = await Promise.all([createArea(), loginAs('STUDENT')]);
  const { id } = await prisma.parkingSlot.create({
    data: { areaId: area.id, slotNumber: 'T-1', designation: 'STUDENT' },
  });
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

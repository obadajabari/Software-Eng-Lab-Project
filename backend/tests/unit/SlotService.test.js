// Unit tests: slot rules, with a fake slot repository.
const SlotService = require('../../src/services/SlotService');

const student = { id: 7, role: 'STUDENT' };
const slotA = { id: 1, slotNumber: 'A-01', areaId: 1, area: { name: 'Main Gate' }, designation: 'STUDENT', status: 'AVAILABLE', occupiedBy: null };

function serviceWith(slots) {
  return { slots, service: new SlotService({ slots }) };
}

test('a slot never shows who else is parked in it', async () => {
  const { service } = serviceWith({ findAll: jest.fn().mockResolvedValue([{ ...slotA, status: 'OCCUPIED', occupiedBy: 99 }]) });
  const [slot] = await service.list(student);
  expect(slot.occupiedByMe).toBe(false);
  expect(slot).not.toHaveProperty('occupiedBy');
});

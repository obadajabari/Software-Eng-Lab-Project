// Unit tests: slot rules, with a fake slot repository.
const SlotService = require('../../src/services/SlotService');
const { StudentPolicy } = require('../../src/policies/parkingPolicies');

const policies = { STUDENT: new StudentPolicy() };
const student = { id: 7, role: 'STUDENT' };
const slotA = { id: 1, slotNumber: 'A-01', areaId: 1, area: { name: 'Main Gate' }, designation: 'STUDENT', status: 'AVAILABLE', occupiedBy: null };

function serviceWith(overrides) {
  const slots = {
    findByOccupant: jest.fn().mockResolvedValue(null),
    findById: jest.fn().mockResolvedValue(slotA),
    occupy: jest.fn().mockResolvedValue(true),
    release: jest.fn().mockResolvedValue(true),
    ...overrides,
  };
  return { slots, service: new SlotService({ slots, policies }) };
}

test('occupying a free slot works', async () => {
  const { slots, service } = serviceWith();
  await service.occupy(student, 1);
  expect(slots.occupy).toHaveBeenCalledWith(1, 7);
});

test('BR-07: a user who already holds a slot is refused', async () => {
  const { slots, service } = serviceWith({ findByOccupant: jest.fn().mockResolvedValue(slotA) });
  await expect(service.occupy(student, 1)).rejects.toMatchObject({ status: 409, code: 'ALREADY_HOLDING' });
  expect(slots.occupy).not.toHaveBeenCalled();
});

test('FR-08: a student is refused a Staff slot', async () => {
  const { slots, service } = serviceWith({
    findById: jest.fn().mockResolvedValue({ ...slotA, designation: 'STAFF' }),
  });
  await expect(service.occupy(student, 1)).rejects.toMatchObject({ status: 403, code: 'STAFF_ONLY' });
  expect(slots.occupy).not.toHaveBeenCalled();
});

test('BR-08: a slot that was just taken is refused', async () => {
  const { service } = serviceWith({ occupy: jest.fn().mockResolvedValue(false) });
  await expect(service.occupy(student, 1)).rejects.toMatchObject({ status: 409, code: 'SLOT_OCCUPIED' });
});

test('BR-09: a user cannot release a slot they do not hold', async () => {
  const { service } = serviceWith({ release: jest.fn().mockResolvedValue(false) });
  await expect(service.release(student, 1)).rejects.toMatchObject({ status: 403, code: 'NOT_YOUR_SLOT' });
});

test('a slot never shows who else is parked in it', async () => {
  const { service } = serviceWith({ findAll: jest.fn().mockResolvedValue([{ ...slotA, status: 'OCCUPIED', occupiedBy: 99 }]) });
  const [slot] = await service.list(student);
  expect(slot.occupiedByMe).toBe(false);
  expect(slot).not.toHaveProperty('occupiedBy');
});

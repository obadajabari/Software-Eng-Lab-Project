// Unit tests: administrator rules, with a fake slot repository.
const AdminService = require('../../src/services/AdminService');

test('BR-12: an occupied slot is removed only after confirming', async () => {
  const slots = { findById: async () => ({ id: 1, status: 'OCCUPIED' }), remove: jest.fn() };
  const service = new AdminService({ slots });

  await expect(service.removeSlot({ id: 9 }, 1, false)).rejects.toMatchObject({ code: 'CONFIRM_REQUIRED' });
  expect(slots.remove).not.toHaveBeenCalled();

  await service.removeSlot({ id: 9 }, 1, true);
  expect(slots.remove).toHaveBeenCalledWith(1, 9);
});

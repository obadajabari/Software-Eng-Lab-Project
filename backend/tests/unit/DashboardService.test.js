// Unit tests: dashboard numbers, with fake repositories.
const DashboardService = require('../../src/services/DashboardService');

const areas = { findAll: async () => [{ id: 1, name: 'Main Gate' }, { id: 2, name: 'Library' }] };

test('FR-13: the dashboard adds up the slots and the percentage', async () => {
  const slots = {
    countByAreaAndStatus: async () => [
      { areaId: 1, status: 'AVAILABLE', count: 3 },
      { areaId: 1, status: 'OCCUPIED', count: 1 },
      { areaId: 2, status: 'OCCUPIED', count: 2 },
    ],
  };
  expect(await new DashboardService({ slots, areas }).summary()).toEqual({
    total: 6,
    available: 3,
    occupied: 3,
    occupancyPct: 50,
    areas: [
      { id: 1, name: 'Main Gate', total: 4, available: 3, occupied: 1 },
      { id: 2, name: 'Library', total: 2, available: 0, occupied: 2 },
    ],
  });
});

test('the dashboard works with no slots (no division by zero)', async () => {
  const slots = { countByAreaAndStatus: async () => [] };
  const result = await new DashboardService({ slots, areas }).summary();
  expect(result.occupancyPct).toBe(0);
});

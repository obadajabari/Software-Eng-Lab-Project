// Calculates the numbers of the administrator dashboard.
class DashboardService {
  constructor({ slots, areas }) {
    this.slots = slots;
    this.areas = areas;
  }

  async summary() {
    const [areas, counts] = await Promise.all([this.areas.findAll(), this.slots.countByAreaAndStatus()]);
    const countOf = (areaId, status) =>
      counts.find((row) => row.areaId === areaId && row.status === status)?.count ?? 0;

    const perArea = areas.map(({ id, name }) => {
      const available = countOf(id, 'AVAILABLE');
      const occupied = countOf(id, 'OCCUPIED');
      return { id, name, total: available + occupied, available, occupied };
    });
    const available = sum(perArea, 'available');
    const occupied = sum(perArea, 'occupied');
    const total = available + occupied;
    return {
      total,
      available,
      occupied,
      occupancyPct: total === 0 ? 0 : Math.round((occupied / total) * 100),
      areas: perArea,
    };
  }
}

function sum(rows, field) {
  return rows.reduce((total, row) => total + row[field], 0);
}

module.exports = DashboardService;

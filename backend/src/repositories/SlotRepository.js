// Repository pattern: all database queries for slots.
const withArea = { area: true };

class SlotRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  findAll({ areaId, status } = {}) {
    return this.prisma.parkingSlot.findMany({
      where: { areaId, status },
      include: withArea,
      orderBy: [{ area: { name: 'asc' } }, { slotNumber: 'asc' }],
    });
  }
}

module.exports = SlotRepository;

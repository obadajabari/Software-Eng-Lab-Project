// Repository pattern: all database queries for slots.
const withArea = { area: true };

class SlotRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  findAll() {
    return this.prisma.parkingSlot.findMany({
      include: withArea,
      orderBy: [{ area: { name: 'asc' } }, { slotNumber: 'asc' }],
    });
  }
}

module.exports = SlotRepository;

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

  findById(id) {
    return this.prisma.parkingSlot.findUnique({ where: { id }, include: withArea });
  }

  findByOccupant(userId) {
    return this.prisma.parkingSlot.findUnique({ where: { occupiedBy: userId }, include: withArea });
  }

  occupy(slotId, userId) {
    return this.prisma.$transaction(async (tx) => {
      const changed = await tx.$executeRaw`
        UPDATE parking_slots
        SET status = 'OCCUPIED', occupied_by = ${userId}, occupied_at = NOW(3), updated_at = NOW(3)
        WHERE id = ${slotId} AND status = 'AVAILABLE'`;
      if (changed === 0) return false;
      await tx.slotEvent.create({ data: { slotId, userId, action: 'OCCUPY' } });
      return true;
    });
  }
}

module.exports = SlotRepository;

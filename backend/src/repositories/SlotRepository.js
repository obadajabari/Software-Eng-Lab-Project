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

  release(slotId, userId) {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.parkingSlot.updateMany({
        where: { id: slotId, occupiedBy: userId },
        data: { status: 'AVAILABLE', occupiedBy: null, occupiedAt: null },
      });
      if (count === 0) return false;
      await tx.slotEvent.create({ data: { slotId, userId, action: 'RELEASE' } });
      return true;
    });
  }

  create(data, adminId) {
    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.parkingSlot.create({ data, include: withArea });
      await tx.slotEvent.create({ data: { slotId: slot.id, userId: adminId, action: 'ADD' } });
      return slot;
    });
  }

  update(id, data, adminId) {
    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.parkingSlot.update({ where: { id }, data, include: withArea });
      await tx.slotEvent.create({ data: { slotId: id, userId: adminId, action: 'UPDATE' } });
      return slot;
    });
  }

  setStatus(id, status, adminId) {
    return this.prisma.$transaction(async (tx) => {
      const slot = await tx.parkingSlot.update({
        where: { id },
        data: { status, occupiedBy: null, occupiedAt: status === 'OCCUPIED' ? new Date() : null },
        include: withArea,
      });
      await tx.slotEvent.create({ data: { slotId: id, userId: adminId, action: 'STATUS_CHANGE' } });
      return slot;
    });
  }

  remove(id, adminId) {
    return this.prisma.$transaction(async (tx) => {
      await tx.slotEvent.create({ data: { slotId: id, userId: adminId, action: 'REMOVE' } });
      await tx.parkingSlot.delete({ where: { id } });
    });
  }

  async countByAreaAndStatus() {
    const rows = await this.prisma.parkingSlot.groupBy({ by: ['areaId', 'status'], _count: true });
    return rows.map((row) => ({ areaId: row.areaId, status: row.status, count: row._count }));
  }
}

module.exports = SlotRepository;

// Repository pattern: all database queries for parking areas.
class AreaRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  findAll() {
    return this.prisma.parkingArea.findMany({ orderBy: { name: 'asc' } });
  }

  findById(id) {
    return this.prisma.parkingArea.findUnique({ where: { id } });
  }
}

module.exports = AreaRepository;

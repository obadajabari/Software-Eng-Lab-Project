// Repository pattern: all database queries for parking areas.
class AreaRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  findAll() {
    return this.prisma.parkingArea.findMany({ orderBy: { name: 'asc' } });
  }
}

module.exports = AreaRepository;

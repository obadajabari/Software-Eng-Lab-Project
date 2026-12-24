// Repository pattern: all database queries for users.
class UserRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  findByEmail(email) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  create({ fullName, email, passwordHash, role }) {
    return this.prisma.user.create({ data: { fullName, email, passwordHash, role } });
  }
}

module.exports = UserRepository;

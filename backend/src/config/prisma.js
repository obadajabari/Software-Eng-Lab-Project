// Singleton pattern: one shared database client for the whole server.
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;

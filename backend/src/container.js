// Creates the repositories and services once and connects them (Dependency Inversion).
const prisma = require('./config/prisma');
const env = require('./config/env');
const UserRepository = require('./repositories/UserRepository');
const AuthService = require('./services/AuthService');

const users = new UserRepository(prisma);

module.exports = {
  authService: new AuthService({ users, ...env }),
};

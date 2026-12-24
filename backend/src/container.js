// Creates the repositories and services once and connects them (Dependency Inversion).
const prisma = require('./config/prisma');
const env = require('./config/env');
const UserRepository = require('./repositories/UserRepository');
const AreaRepository = require('./repositories/AreaRepository');
const SlotRepository = require('./repositories/SlotRepository');
const { StudentPolicy, StaffPolicy } = require('./policies/parkingPolicies');
const AuthService = require('./services/AuthService');
const SlotService = require('./services/SlotService');
const AdminService = require('./services/AdminService');
const DashboardService = require('./services/DashboardService');

const users = new UserRepository(prisma);
const areas = new AreaRepository(prisma);
const slots = new SlotRepository(prisma);
const policies = { STUDENT: new StudentPolicy(), STAFF: new StaffPolicy() };

module.exports = {
  areas,
  authService: new AuthService({ users, ...env }),
  slotService: new SlotService({ slots, policies }),
  adminService: new AdminService({ slots, areas }),
  dashboardService: new DashboardService({ slots, areas }),
};

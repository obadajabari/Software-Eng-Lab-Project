// Adds sample areas, slots and the first administrator. It can run many times without repeating data.
require('dotenv/config');
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

const AREAS = [
  { name: 'Main Gate', prefix: 'A', studentSlots: 8, staffSlots: 4 },
  { name: 'Engineering Building', prefix: 'B', studentSlots: 6, staffSlots: 4 },
  { name: 'Library', prefix: 'C', studentSlots: 6, staffSlots: 2 },
];

async function seedArea({ name, prefix, studentSlots, staffSlots }) {
  const area = await prisma.parkingArea.upsert({
    where: { name },
    update: {},
    create: { name },
  });

  for (let i = 1; i <= studentSlots + staffSlots; i++) {
    const slotNumber = `${prefix}-${String(i).padStart(2, '0')}`;
    const designation = i <= studentSlots ? 'STUDENT' : 'STAFF';
    await prisma.parkingSlot.upsert({
      where: { areaId_slotNumber: { areaId: area.id, slotNumber } },
      update: {},
      create: { areaId: area.id, slotNumber, designation },
    });
  }
}

async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before seeding');
  }
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      fullName: 'Parking Administrator',
      email: ADMIN_EMAIL,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: 'ADMIN',
    },
  });
}

async function main() {
  for (const area of AREAS) await seedArea(area);
  await seedAdmin();
  console.log('Seed finished');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

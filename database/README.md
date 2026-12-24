# Database

MySQL, managed with Prisma. The files live in `backend/prisma/` because Prisma runs from the backend:

- `schema.prisma`: the four tables from SRS section 8.2
- `migrations/`: the SQL that creates them, in order
- `seed.js`: sample areas, slots and an administrator

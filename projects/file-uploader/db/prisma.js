const { PrismaClient } = require('../generated/prisma');
const { PrismaPg } = require('@prisma/adapter-pg');

// One shared Prisma client for the whole app. Prisma talks to PostgreSQL through the pg adapter.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

module.exports = new PrismaClient({
  adapter,
  // Never load the file contents unless a query asks for them (only downloads do)
  omit: { file: { data: true } },
});

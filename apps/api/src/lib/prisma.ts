import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

function requireDatabaseUrl(): string {
  const url = process.env['DATABASE_URL'];
  if (!url) {
    throw new Error('DATABASE_URL is required to create PrismaClient');
  }
  return url;
}

/** Prisma ORM 7 expects a driver adapter for PostgreSQL. */
export function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg(requireDatabaseUrl());
  return new PrismaClient({ adapter });
}

let singleton: PrismaClient | undefined;

export function getPrisma(): PrismaClient {
  if (!singleton) {
    singleton = createPrismaClient();
  }
  return singleton;
}

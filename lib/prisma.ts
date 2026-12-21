import { PrismaClient } from '@/lib/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
const isLocalDb = !!connectionString && /@(localhost|127\.0\.0\.1)/.test(connectionString);

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createClient() {
  const pool = new pg.Pool({
    connectionString,
    // Una base local normalmente no usa SSL; las gestionadas (Prisma Postgres, Neon…) sí.
    ssl: isLocalDb ? false : { rejectUnauthorized: false },
    // En serverless cada instancia abre pocas conexiones para no agotar el límite de la base.
    max: 5,
    idleTimeoutMillis: 10_000,
  });

  return new PrismaClient({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

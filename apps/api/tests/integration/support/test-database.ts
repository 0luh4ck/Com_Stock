import {
  createPrismaClient,
  type PrismaClient,
} from '../../../src/infrastructure/database/prisma-client.js';

export function createTestPrisma(): PrismaClient {
  const databaseUrl = process.env['DATABASE_URL_TEST'];
  if (!databaseUrl) throw new Error('DATABASE_URL_TEST manquante : lancer pnpm env:init');
  return createPrismaClient(databaseUrl);
}

export async function resetDatabase(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction([
    prisma.$executeRaw`ALTER TABLE "audit_logs" DISABLE TRIGGER "audit_logs_no_truncate"`,
    prisma.$executeRaw`TRUNCATE TABLE "users", "currencies", "units", "warehouses", "parties", "settings", "periods", "audit_logs" CASCADE`,
    prisma.$executeRaw`ALTER TABLE "audit_logs" ENABLE TRIGGER "audit_logs_no_truncate"`,
  ]);
}

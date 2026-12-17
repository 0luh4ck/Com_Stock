import { createPrismaClient } from '../src/infrastructure/database/prisma-client.js';
import { seedCatalog, seedParties } from './seed/catalog.js';
import { seedCurrencies, seedSettings, seedUnits } from './seed/reference-data.js';
import { seedUsers } from './seed/users.js';

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`);
  return value;
}

async function main(): Promise<void> {
  const prisma = createPrismaClient(requiredEnv('DATABASE_URL'));
  try {
    const adminId = await seedUsers(
      prisma,
      requiredEnv('SEED_ADMIN_EMAIL'),
      requiredEnv('SEED_DEFAULT_PASSWORD'),
    );
    await seedCurrencies(prisma, adminId);
    await seedSettings(prisma);
    await seedParties(prisma);
    await seedCatalog(prisma, await seedUnits(prisma), adminId);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});

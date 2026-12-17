import { afterAll, beforeEach, expect, it } from 'vitest';
import { createTestPrisma, resetDatabase } from '../support/test-database.js';

const prisma = createTestPrisma();

beforeEach(async () => {
  await resetDatabase(prisma);
  await prisma.auditLog.create({
    data: { action: 'TEST', entityType: 'Test', after: { valeur: 1 } },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

it('refuse la modification d une ligne d audit', async () => {
  const update = prisma.auditLog.updateMany({ data: { action: 'MODIFIE' } });
  await expect(update).rejects.toThrow(/audit_logs is immutable/);
});

it('refuse la suppression d une ligne d audit', async () => {
  const deletion = prisma.auditLog.deleteMany();
  await expect(deletion).rejects.toThrow(/audit_logs is immutable/);
});

it('refuse le vidage de la table d audit', async () => {
  const truncate = prisma.$executeRaw`TRUNCATE TABLE "audit_logs"`;
  await expect(truncate).rejects.toThrow(/audit_logs is immutable/);
});

it('conserve la ligne apres les tentatives refusees', async () => {
  await prisma.auditLog.updateMany({ data: { action: 'X' } }).catch(() => undefined);
  expect(await prisma.auditLog.count({ where: { action: 'TEST' } })).toBe(1);
});

import { afterAll, beforeAll, beforeEach } from 'vitest';
import { createAccounts } from './accounts.js';
import { createTestApp, type TestContext } from './app-fixture.js';
import { resetDatabase } from './test-database.js';

export function useTestApp(overrides: Record<string, string> = {}): () => TestContext {
  let context: TestContext | undefined;
  const current = (): TestContext => {
    if (!context) throw new Error('Application de test non initialisée');
    return context;
  };
  beforeAll(async () => {
    context = await createTestApp(overrides);
  });
  beforeEach(async () => {
    await resetDatabase(current().prisma);
    await createAccounts(current().prisma);
    current().logs.length = 0;
  });
  afterAll(async () => {
    await current().app.close();
    await current().prisma.$disconnect();
  });
  return current;
}

import { expect, it } from 'vitest';
import { receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import {
  countInventory,
  createInventory,
  startInventory,
  validateInventory,
} from './support/inventory-actions.js';

const context = useTestApp();

async function counting() {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  const count = { productId: world.productId, locationId: world.binA, quantity: '5' };
  return { world, id, count };
}

it('refuse les transitions invalides (409) : valider ou compter en brouillon, démarrer deux fois', async () => {
  const world = await seedWorld(context());
  const id = await createInventory(context(), world);
  const count = { productId: world.productId, locationId: world.binA, quantity: '1' };
  expect((await validateInventory(context(), world.session, id)).status).toBe(409);
  expect((await countInventory(context(), world.session, id, [count])).status).toBe(409);
  expect((await startInventory(context(), world.session, id)).status).toBe(200);
  expect((await startInventory(context(), world.session, id)).status).toBe(409);
});

it('refuse de valider deux fois et de compter après validation (409)', async () => {
  const { world, id, count } = await counting();
  await countInventory(context(), world.session, id, [count]);
  expect((await validateInventory(context(), world.session, id)).status).toBe(200);
  expect((await validateInventory(context(), world.session, id)).status).toBe(409);
  expect((await countInventory(context(), world.session, id, [count])).status).toBe(409);
});

it('refuse une période clôturée (409) sans rien écrire, la session reste en comptage', async () => {
  const { world, id, count } = await counting();
  await countInventory(context(), world.session, id, [count]);
  const now = new Date();
  const period = { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
  await context().prisma.period.create({ data: { ...period, status: 'CLOSED', closedAt: now } });
  const result = await validateInventory(context(), world.session, id);
  const session = await context().prisma.inventorySession.findUniqueOrThrow({ where: { id } });
  expect([result.status, session.status]).toEqual([409, 'COUNTING']);
  expect(await context().prisma.stockMovement.count({ where: { type: 'ADJUSTMENT_OUT' } })).toBe(0);
});

it('un inventaire inconnu répond 404', async () => {
  const world = await seedWorld(context());
  const unknown = '00000000-0000-4000-8000-000000000000';
  expect((await startInventory(context(), world.session, unknown)).status).toBe(404);
});

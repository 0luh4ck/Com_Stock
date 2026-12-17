import { expect, it } from 'vitest';
import { issue, receive } from '../stock/support/stock-actions.js';
import { levelOf, valuationOf } from '../stock/support/stock-queries.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import {
  countInventory,
  createInventory,
  startInventory,
  validateInventory,
} from './support/inventory-actions.js';

const context = useTestApp();

async function runInventory(counted: string) {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  const started = await startInventory(context(), world.session, id);
  const counts = [{ productId: world.productId, locationId: world.binA, quantity: counted }];
  await countInventory(context(), world.session, id, counts);
  const validated = await validateInventory(context(), world.session, id);
  return { world, id, started, validated };
}

it('parcours complet : un manquant génère une sortie d’ajustement valorisée au coût moyen', async () => {
  const { world, id, started, validated } = await runInventory('8');
  const { productId, binA } = world;
  expect([started.status, validated.status]).toEqual([200, 200]);
  expect(await levelOf(context(), productId, binA)).toBe('8');
  expect(await valuationOf(context(), productId)).toEqual({ quantity: '8', value: '800' });
  const line = await context().prisma.inventoryLine.findFirstOrThrow({ where: { sessionId: id } });
  expect(
    [line.theoreticalQuantity, line.countedQuantity, line.varianceQuantity].map(String),
  ).toEqual(['10', '8', '-2']);
});

it('un surplus génère une entrée d’ajustement liée à la session, avec audit', async () => {
  const { id } = await runInventory('12');
  const adjustment = await context().prisma.stockMovement.findFirstOrThrow({
    where: { type: 'ADJUSTMENT_IN' },
  });
  expect(adjustment.inventorySessionId).toBe(id);
  expect(adjustment.value.toString()).toBe('200');
  const audits = await context().prisma.auditLog.findMany({
    where: { entityType: 'InventorySession' },
  });
  expect(audits.map((entry) => entry.action).sort()).toEqual([
    'INVENTORY_COUNTED',
    'INVENTORY_CREATED',
    'INVENTORY_STARTED',
    'INVENTORY_VALIDATED',
  ]);
});

it('un comptage égal au théorique ne génère aucun mouvement d’ajustement', async () => {
  await runInventory('10');
  expect(
    await context().prisma.stockMovement.count({
      where: { type: { in: ['ADJUSTMENT_IN', 'ADJUSTMENT_OUT'] } },
    }),
  ).toBe(0);
});

it('le stock théorique est figé à l’ouverture : l’écart s’applique au stock courant', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  await issue(context(), world, '3');
  const counts = [{ productId: world.productId, locationId: world.binA, quantity: '6' }];
  await countInventory(context(), world.session, id, counts);
  expect((await validateInventory(context(), world.session, id)).status).toBe(200);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('3');
});

it('un écart rendant le stock négatif est refusé (409) et la session reste en comptage', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  await issue(context(), world, '9');
  const counts = [{ productId: world.productId, locationId: world.binA, quantity: '4' }];
  await countInventory(context(), world.session, id, counts);
  const result = await validateInventory(context(), world.session, id);
  const session = await context().prisma.inventorySession.findUniqueOrThrow({ where: { id } });
  expect([result.status, session.status]).toEqual([409, 'COUNTING']);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('1');
});

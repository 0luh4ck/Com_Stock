import { expect, it } from 'vitest';
import { receive } from '../stock/support/stock-actions.js';
import { levelOf } from '../stock/support/stock-queries.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import {
  countInventory,
  createInventory,
  startInventory,
  validateInventory,
} from './support/inventory-actions.js';

const context = useTestApp();

it('deux validations simultanées : une seule réussit, un seul jeu d’ajustements', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  const counts = [{ productId: world.productId, locationId: world.binA, quantity: '4' }];
  await countInventory(context(), world.session, id, counts);
  const results = await Promise.all([
    validateInventory(context(), world.session, id),
    validateInventory(context(), world.session, id),
  ]);
  expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('4');
  expect(await context().prisma.stockMovement.count({ where: { type: 'ADJUSTMENT_OUT' } })).toBe(1);
});

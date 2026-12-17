import { expect, it } from 'vitest';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import {
  createOrder,
  orderAction,
  receiveLine,
  seedSupplier,
} from './support/purchasing-actions.js';

const context = useTestApp();

it('dix réceptions simultanées de 1 sur un bon de 5 : exactement 5 réussissent', async () => {
  const world = await seedWorld(context());
  const order = await createOrder(context(), world, await seedSupplier(context()), '5');
  await orderAction(context(), world.session, order.id, 'order');
  const reception = { locationId: world.binA, quantity: '1' };
  const results = await Promise.all(
    Array.from({ length: 10 }, () => receiveLine(context(), world.session, order, reception)),
  );
  const statuses = results.map((result) => result.status);
  expect(statuses.filter((status) => status === 200)).toHaveLength(5);
  expect(statuses.filter((status) => status === 422 || status === 409)).toHaveLength(5);
  const level = await context().prisma.stockLevel.findFirstOrThrow();
  expect(level.quantity.toString()).toBe('5');
});

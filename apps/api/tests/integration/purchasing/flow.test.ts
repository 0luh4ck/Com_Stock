import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import {
  createOrder,
  orderAction,
  receiveLine,
  seedSupplier,
} from './support/purchasing-actions.js';

const context = useTestApp();

async function orderedOrder() {
  const world = await seedWorld(context());
  const supplierId = await seedSupplier(context());
  const order = await createOrder(context(), world, supplierId);
  await orderAction(context(), world.session, order.id, 'order');
  return { world, order, supplierId };
}

it('parcourt DRAFT, ORDERED, PARTIAL puis RECEIVED avec mouvements IN liés aux lignes', async () => {
  const { world, order } = await orderedOrder();
  const first = await receiveLine(context(), world.session, order, {
    locationId: world.binA,
    quantity: '4',
  });
  expect(first.status).toBe(200);
  const partial = await callApi(context(), world.session, 'GET', `/purchase-orders/${order.id}`);
  expect(partial.json).toMatchObject({ status: 'PARTIAL' });
  await receiveLine(context(), world.session, order, { locationId: world.binB, quantity: '6' });
  const done = await callApi(context(), world.session, 'GET', `/purchase-orders/${order.id}`);
  expect(done.json).toMatchObject({ status: 'RECEIVED' });
  const linked = await context().prisma.stockMovement.count({
    where: { type: 'IN', purchaseOrderLineId: { not: null } },
  });
  expect(linked).toBe(2);
});

it('refuse une quantité cumulée supérieure à la commande (422) sans écrire', async () => {
  const { world, order } = await orderedOrder();
  await receiveLine(context(), world.session, order, { locationId: world.binA, quantity: '8' });
  const over = await receiveLine(context(), world.session, order, {
    locationId: world.binA,
    quantity: '3',
  });
  expect(over.status).toBe(422);
  expect(await context().prisma.stockMovement.count()).toBe(1);
});

it('refuse la réception d’un brouillon ou d’un bon reçu (409)', async () => {
  const world = await seedWorld(context());
  const order = await createOrder(context(), world, await seedSupplier(context()));
  const reception = { locationId: world.binA, quantity: '1' };
  expect((await receiveLine(context(), world.session, order, reception)).status).toBe(409);
});

it('refuse la réception dans un emplacement inconnu (422)', async () => {
  const { world, order } = await orderedOrder();
  const unknown = '00000000-0000-4000-8000-000000000000';
  const result = await receiveLine(context(), world.session, order, {
    locationId: unknown,
    quantity: '1',
  });
  expect(result.status).toBe(422);
});

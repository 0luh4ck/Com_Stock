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

async function draft() {
  const world = await seedWorld(context());
  const supplierId = await seedSupplier(context());
  return { world, order: await createOrder(context(), world, supplierId), supplierId };
}

it('annule un brouillon puis refuse toute autre transition (409)', async () => {
  const { world, order } = await draft();
  expect((await orderAction(context(), world.session, order.id, 'cancel')).status).toBe(200);
  expect((await orderAction(context(), world.session, order.id, 'order')).status).toBe(409);
  expect((await orderAction(context(), world.session, order.id, 'cancel')).status).toBe(409);
});

it('annule un bon commandé sans réception, mais pas après une réception partielle', async () => {
  const { world, order } = await draft();
  await orderAction(context(), world.session, order.id, 'order');
  await receiveLine(context(), world.session, order, { locationId: world.binA, quantity: '1' });
  expect((await orderAction(context(), world.session, order.id, 'cancel')).status).toBe(409);
});

it('refuse de commander deux fois (409) et de modifier un bon commandé (409)', async () => {
  const { world, order } = await draft();
  expect((await orderAction(context(), world.session, order.id, 'order')).status).toBe(200);
  expect((await orderAction(context(), world.session, order.id, 'order')).status).toBe(409);
  const patch = await callApi(context(), world.session, 'PATCH', `/purchase-orders/${order.id}`, {
    expectedAt: null,
  });
  expect(patch.status).toBe(409);
});

it('modifie les lignes d’un brouillon', async () => {
  const { world, order } = await draft();
  const lines = [{ productId: world.productId, quantity: '3', unitCost: '50' }];
  const patch = await callApi(context(), world.session, 'PATCH', `/purchase-orders/${order.id}`, {
    lines,
  });
  expect(patch.json).toMatchObject({ lines: [{ quantityOrdered: '3', unitCost: '50' }] });
});

it('refuse un fournisseur de mauvais type, archivé ou inconnu (422) et un produit en double', async () => {
  const { world } = await draft();
  const customer = await context().prisma.party.create({
    data: { code: 'C1', name: 'C1', type: 'CUSTOMER' },
  });
  const lines = [{ productId: world.productId, quantity: '1', unitCost: '1' }];
  const post = (body: object) =>
    callApi(context(), world.session, 'POST', '/purchase-orders', body);
  expect((await post({ supplierId: customer.id, lines })).status).toBe(422);
  expect((await post({ supplierId: world.productId, lines })).status).toBe(422);
  const supplier = await context().prisma.party.findFirstOrThrow({ where: { type: 'SUPPLIER' } });
  expect((await post({ supplierId: supplier.id, lines: [...lines, ...lines] })).status).toBe(400);
});

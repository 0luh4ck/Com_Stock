import { expect, it } from 'vitest';
import { receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { callApi } from '../catalog/catalog-client.js';
import { useTestApp } from '../support/use-test-app.js';
import { countInventory, createInventory, startInventory } from './support/inventory-actions.js';

const context = useTestApp();

it('compte un produit absent du stock théorique (théorique 0) dans le périmètre', async () => {
  const world = await seedWorld(context());
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  const counts = [{ productId: world.productId, locationId: world.binB, quantity: '4' }];
  expect((await countInventory(context(), world.session, id, counts)).status).toBe(200);
  const line = await context().prisma.inventoryLine.findFirstOrThrow({ where: { sessionId: id } });
  expect(line.theoreticalQuantity.toString()).toBe('0');
});

async function createLocations() {
  const { prisma } = context();
  const aisle = await prisma.location.findFirstOrThrow({ where: { type: 'AISLE' } });
  const { warehouseId } = aisle;
  const bin = { warehouseId, parentId: aisle.id, type: 'BIN', code: 'B3', name: 'B3' } as const;
  const zone = { warehouseId, type: 'ZONE', code: 'Z2', name: 'Z2' } as const;
  return {
    outside: await prisma.location.create({ data: bin }),
    zone: await prisma.location.create({ data: zone }),
  };
}

it('refuse un comptage hors périmètre ou en double (422 / 400)', async () => {
  const world = await seedWorld(context());
  const { outside, zone } = await createLocations();
  const id = await createInventory(context(), world, zone.id);
  await startInventory(context(), world.session, id);
  const count = { productId: world.productId, locationId: outside.id, quantity: '1' };
  expect((await countInventory(context(), world.session, id, [count])).status).toBe(422);
  expect((await countInventory(context(), world.session, id, [count, count])).status).toBe(400);
});

it('refuse un entrepôt ou un emplacement inconnu à la création (422)', async () => {
  const world = await seedWorld(context());
  const unknown = '00000000-0000-4000-8000-000000000000';
  const warehouse = await context().prisma.warehouse.findFirstOrThrow();
  const badWarehouse = await callApi(context(), world.session, 'POST', '/inventories', {
    warehouseId: unknown,
  });
  const badLocation = await callApi(context(), world.session, 'POST', '/inventories', {
    warehouseId: warehouse.id,
    locationId: unknown,
  });
  expect([badWarehouse.status, badLocation.status]).toEqual([422, 422]);
});

it('ne fige que les niveaux du périmètre', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '5', '10');
  await receive(context(), world, '7', '10', { locationId: world.binB });
  const aisle = await context().prisma.location.findFirstOrThrow({ where: { type: 'AISLE' } });
  const id = await createInventory(context(), world, aisle.id);
  await startInventory(context(), world.session, id);
  expect(await context().prisma.inventoryLine.count({ where: { sessionId: id } })).toBe(2);
});

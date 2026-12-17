import { expect, it } from 'vitest';
import { z } from 'zod';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, loginManager } from './catalog-client.js';
import { createProduct } from './catalog-data.js';

const context = useTestApp();
const pageSchema = z.object({ items: z.array(z.object({ sku: z.string() })), total: z.number() });

it('refuse un SKU dupliqué sans tenir compte de la casse (409)', async () => {
  const manager = await loginManager(context());
  await createProduct(context(), manager, 'ABC-1');
  const unit = await context().prisma.unit.findFirstOrThrow();
  const duplicate = await callApi(context(), manager, 'POST', '/products', {
    sku: 'abc-1',
    name: 'Doublon',
    baseUnitId: unit.id,
  });
  expect(duplicate.status).toBe(409);
});

it('refuse un produit dont l’unité de base est inconnue (422)', async () => {
  const manager = await loginManager(context());
  const result = await callApi(context(), manager, 'POST', '/products', {
    sku: 'X',
    name: 'X',
    baseUnitId: '00000000-0000-4000-8000-000000000000',
  });
  expect(result.status).toBe(422);
});

it('recherche par SKU ou désignation et pagine avec un tri déterministe', async () => {
  const manager = await loginManager(context());
  for (const sku of ['P-001', 'P-002', 'P-003', 'Q-001'])
    await createProduct(context(), manager, sku);
  const search = pageSchema.parse(
    (await callApi(context(), manager, 'GET', '/products?q=p-00')).json,
  );
  const page = pageSchema.parse(
    (await callApi(context(), manager, 'GET', '/products?pageSize=2&page=2')).json,
  );
  expect(search.total).toBe(3);
  expect(page.items.map((item) => item.sku)).toEqual(['Q-001'].length ? ['P-003', 'Q-001'] : []);
  expect(page.total).toBe(4);
});

it('refuse un pageSize supérieur à 100 (400)', async () => {
  const manager = await loginManager(context());
  const result = await callApi(context(), manager, 'GET', '/products?pageSize=101');
  expect(result.status).toBe(400);
});

it('refuse un SKU contenant une injection et ne casse pas la recherche', async () => {
  const manager = await loginManager(context());
  const search = await callApi(
    context(),
    manager,
    'GET',
    `/products?q=${encodeURIComponent("'; DROP TABLE products;--")}`,
  );
  expect(search.status).toBe(200);
  expect(await context().prisma.product.count()).toBe(0);
});

it('archive un produit en stock : refus 409 ; hors stock : 204 puis 404', async () => {
  const manager = await loginManager(context());
  const id = await createProduct(context(), manager, 'S-1');
  const location = await seedLocation();
  await context().prisma.stockLevel.create({
    data: { productId: id, locationId: location, quantity: '5' },
  });
  expect((await callApi(context(), manager, 'DELETE', `/products/${id}`)).status).toBe(409);
  await context().prisma.stockLevel.updateMany({ data: { quantity: '0' } });
  expect((await callApi(context(), manager, 'DELETE', `/products/${id}`)).status).toBe(204);
  expect((await callApi(context(), manager, 'GET', `/products/${id}`)).status).toBe(404);
});

async function seedLocation(): Promise<string> {
  const warehouse = await context().prisma.warehouse.create({ data: { code: 'W', name: 'W' } });
  const location = await context().prisma.location.create({
    data: { warehouseId: warehouse.id, type: 'BIN', code: 'B', name: 'B' },
  });
  return location.id;
}

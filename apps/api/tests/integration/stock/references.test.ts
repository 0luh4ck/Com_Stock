import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { receive } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { levelOf, valuationOf } from './support/stock-queries.js';

const context = useTestApp();

it('refuse un emplacement qui n’est pas un bac, puis archivé (422)', async () => {
  const world = await seedWorld(context());
  const zone = await context().prisma.location.findFirstOrThrow({ where: { type: 'ZONE' } });
  const onZone = await receive(context(), world, '1', '1', { locationId: zone.id });
  await context().prisma.location.update({
    where: { id: world.binA },
    data: { deletedAt: new Date() },
  });
  const onArchived = await receive(context(), world, '1', '1');
  expect([onZone.status, onArchived.status]).toEqual([422, 422]);
});

it('refuse un produit archivé ou un kit comme produit en stock (422)', async () => {
  const world = await seedWorld(context());
  const where = { id: world.productId };
  await context().prisma.product.update({ where, data: { isKit: true } });
  const asKit = await receive(context(), world, '1', '1');
  await context().prisma.product.update({ where, data: { isKit: false, deletedAt: new Date() } });
  const archived = await receive(context(), world, '1', '1');
  expect([asKit.status, archived.status]).toEqual([422, 422]);
});

it('convertit un conditionnement en unité de base et le coût par unité de base', async () => {
  const world = await seedWorld(context());
  const carton = await context().prisma.unit.create({ data: { code: 'CTN', name: 'Carton' } });
  const data = { productId: world.productId, unitId: carton.id, factor: '24' };
  await context().prisma.productUnit.create({ data });
  const result = await receive(context(), world, '2', '2400', { unitId: carton.id });
  expect(result.status).toBe(201);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('48');
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '48', value: '4800' });
});

it('refuse un conditionnement inconnu du produit (422)', async () => {
  const world = await seedWorld(context());
  const other = await context().prisma.unit.create({ data: { code: 'BOX', name: 'Boîte' } });
  const result = await receive(context(), world, '1', '1', { unitId: other.id });
  expect(result.status).toBe(422);
});

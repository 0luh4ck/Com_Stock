import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { receive, transfer } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { levelOf, valuationOf } from './support/stock-queries.js';

const context = useTestApp();

it('transfère entre deux bacs sans changer la valorisation globale', async () => {
  const world = await seedWorld(context());
  const { productId, binA, binB } = world;
  await receive(context(), world, '10', '50');
  expect((await transfer(context(), world, '4', binA, binB)).status).toBe(201);
  expect([
    await levelOf(context(), productId, binA),
    await levelOf(context(), productId, binB),
  ]).toEqual(['6', '4']);
  expect(await valuationOf(context(), productId)).toEqual({ quantity: '10', value: '500' });
});

it('relie les deux jambes par une référence commune et la même valeur', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '50');
  await transfer(context(), world, '4', world.binA, world.binB);
  const types = ['TRANSFER_OUT', 'TRANSFER_IN'] as const;
  const legs = await context().prisma.stockMovement.findMany({
    where: { type: { in: [...types] } },
  });
  expect(new Set(legs.map((leg) => leg.groupReference)).size).toBe(1);
  expect(legs.map((leg) => leg.value.toString())).toEqual(['200', '200']);
});

it('refuse source = destination (400)', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '3', '1');
  const result = await transfer(context(), world, '1', world.binA, world.binA);
  expect(result.status).toBe(400);
});

it('refuse un transfert depuis un stock insuffisant (409) sans rien écrire', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '3', '1');
  const result = await transfer(context(), world, '4', world.binA, world.binB);
  expect(result.status).toBe(409);
  expect(await context().prisma.stockMovement.count()).toBe(1);
  expect(await levelOf(context(), world.productId, world.binB)).toBe('0');
});

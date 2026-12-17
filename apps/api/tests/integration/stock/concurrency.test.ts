import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { issue, receive, transfer } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { levelOf, valuationOf } from './support/stock-queries.js';

const context = useTestApp();

it('20 sorties simultanées sur un stock de 10 : exactement 10 réussissent, stock final 0', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const results = await Promise.all(Array.from({ length: 20 }, () => issue(context(), world, '1')));
  const statuses = results.map((result) => result.status);
  expect(statuses.filter((status) => status === 201)).toHaveLength(10);
  expect(statuses.filter((status) => status === 409)).toHaveLength(10);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('0');
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '0', value: '0' });
});

it('des transferts croisés simultanés ne provoquent aucun deadlock et conservent le total', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '50', '10');
  await receive(context(), world, '50', '10', { locationId: world.binB });
  const { binA, binB } = world;
  const calls = Array.from({ length: 10 }, () => [
    transfer(context(), world, '1', binA, binB),
    transfer(context(), world, '1', binB, binA),
  ]).flat();
  const results = await Promise.all(calls);
  const levels = [
    await levelOf(context(), world.productId, binA),
    await levelOf(context(), world.productId, binB),
  ];
  expect(results.every((result) => result.status === 201)).toBe(true);
  expect(Number(levels[0]) + Number(levels[1])).toBe(100);
});

it('des entrées et sorties mêlées conservent la cohérence stock et valorisation', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '100', '10');
  const calls = Array.from({ length: 10 }, () => [
    receive(context(), world, '2', '10'),
    issue(context(), world, '1'),
  ]).flat();
  await Promise.all(calls);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('110');
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '110', value: '1100' });
});

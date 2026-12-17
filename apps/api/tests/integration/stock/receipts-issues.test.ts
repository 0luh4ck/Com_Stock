import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { issue, receive } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { levelOf, valuationOf } from './support/stock-queries.js';

const context = useTestApp();

it('enregistre une entrée puis une sortie valorisée au coût moyen, avec audit', async () => {
  const world = await seedWorld(context());
  const statuses = [
    (await receive(context(), world, '10', '100')).status,
    (await issue(context(), world, '4')).status,
  ];
  expect(statuses).toEqual([201, 201]);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('6');
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '6', value: '600' });
  const audits = await context().prisma.auditLog.count({
    where: { action: { startsWith: 'STOCK_' } },
  });
  expect(audits).toBe(2);
});

it('refuse une sortie supérieure au stock (409 STOCK_INSUFFICIENT) sans rien modifier', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '5', '10');
  const result = await issue(context(), world, '5.001');
  expect(result.status).toBe(409);
  expect(JSON.stringify(result.json)).toContain('STOCK_INSUFFICIENT');
  expect(await levelOf(context(), world.productId, world.binA)).toBe('5');
  expect(await context().prisma.stockMovement.count()).toBe(1);
});

it('autorise de vider exactement le stock', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '5', '10');
  expect((await issue(context(), world, '5')).status).toBe(201);
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '0', value: '0' });
});

it('refuse une quantité nulle, négative ou mal formée (400)', async () => {
  const world = await seedWorld(context());
  const statuses: number[] = [];
  for (const quantity of ['0', '-1', 'abc'])
    statuses.push((await issue(context(), world, quantity)).status);
  expect(statuses).toEqual([400, 400, 400]);
});

it('refuse une date future de plus de 5 minutes, accepte l’antidatage (422 / 201)', async () => {
  const world = await seedWorld(context());
  const future = new Date(Date.now() + 10 * 60_000).toISOString();
  const past = new Date(Date.now() - 40 * 86_400_000).toISOString();
  expect((await receive(context(), world, '1', '1', { occurredAt: future })).status).toBe(422);
  expect((await receive(context(), world, '1', '1', { occurredAt: past })).status).toBe(201);
});

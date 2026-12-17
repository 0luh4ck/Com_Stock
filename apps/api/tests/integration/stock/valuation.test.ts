import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { issue, receive } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { valuationOf } from './support/stock-queries.js';

const context = useTestApp();
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

it('FIFO : les sorties consomment les couches les plus anciennes', async () => {
  const world = await seedWorld(context());
  await context().prisma.setting.update({
    where: { key: 'valuation.method' },
    data: { value: 'FIFO' },
  });
  await receive(context(), world, '5', '200', { occurredAt: daysAgo(1) });
  await receive(context(), world, '5', '100', { occurredAt: daysAgo(2) });
  expect((await issue(context(), world, '7')).status).toBe(201);
  const movement = await context().prisma.stockMovement.findFirstOrThrow({
    where: { type: 'OUT' },
  });
  expect(movement.value.toString()).toBe('900');
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '3', value: '600' });
});

it('PUMP : le coût moyen pondéré valorise les sorties', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  await receive(context(), world, '10', '200');
  await issue(context(), world, '5');
  const movement = await context().prisma.stockMovement.findFirstOrThrow({
    where: { type: 'OUT' },
  });
  expect(movement.value.toString()).toBe('750');
});

it('convertit un prix en devise au taux en vigueur et enregistre ce taux', async () => {
  const world = await seedWorld(context());
  const admin = await loginAs(context().app, 'ADMIN');
  const rate = { currencyCode: 'EUR', rate: '655.957', effectiveFrom: '2020-01-01T00:00:00.000Z' };
  await callApi(context(), admin, 'POST', '/exchange-rates', rate);
  expect((await receive(context(), world, '2', '10', { currencyCode: 'EUR' })).status).toBe(201);
  const movement = await context().prisma.stockMovement.findFirstOrThrow();
  expect([
    movement.currencyCode,
    movement.exchangeRate.toString(),
    movement.value.toString(),
  ]).toEqual(['EUR', '655.957', '13119.14']);
});

it('refuse une devise sans taux ou inconnue (422)', async () => {
  const world = await seedWorld(context());
  const noRate = await receive(context(), world, '1', '1', { currencyCode: 'EUR' });
  const unknown = await receive(context(), world, '1', '1', { currencyCode: 'ZZZ' });
  expect([noRate.status, unknown.status]).toEqual([422, 422]);
});

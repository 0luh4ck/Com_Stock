import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { receive } from './support/stock-actions.js';
import { seedWorld } from './support/stock-setup.js';
import { levelOf } from './support/stock-queries.js';

const context = useTestApp();

it('refuse tout mouvement dans une période clôturée, y compris par antidatage (409)', async () => {
  const world = await seedWorld(context());
  await context().prisma.period.create({
    data: { year: 2020, month: 3, status: 'CLOSED', closedAt: new Date() },
  });
  const closed = await receive(context(), world, '1', '1', {
    occurredAt: '2020-03-15T10:00:00.000Z',
  });
  const open = await receive(context(), world, '1', '1', {
    occurredAt: '2020-04-15T10:00:00.000Z',
  });
  expect([closed.status, open.status]).toEqual([409, 201]);
  expect(JSON.stringify(closed.json)).toContain('PERIOD_CLOSED');
  expect(await levelOf(context(), world.productId, world.binA)).toBe('1');
});

it('une période clôturée ne laisse aucune trace dans les mouvements ni l’audit', async () => {
  const world = await seedWorld(context());
  await context().prisma.period.create({
    data: { year: 2020, month: 3, status: 'CLOSED', closedAt: new Date() },
  });
  await receive(context(), world, '1', '1', { occurredAt: '2020-03-15T10:00:00.000Z' });
  expect(await context().prisma.stockMovement.count()).toBe(0);
  expect(
    await context().prisma.auditLog.count({ where: { action: { startsWith: 'STOCK_' } } }),
  ).toBe(0);
});

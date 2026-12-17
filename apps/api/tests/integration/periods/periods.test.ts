import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';

const context = useTestApp();

async function close(year: number, month: number, role: 'ADMIN' | 'MANAGER' = 'ADMIN') {
  const session = await loginAs(context().app, role);
  return callApi(context(), session, 'POST', '/periods/close', { year, month });
}

it('clôture un mois terminé avec audit, et refuse le gestionnaire (403)', async () => {
  expect((await close(2020, 3, 'MANAGER')).status).toBe(403);
  expect((await close(2020, 3)).status).toBe(201);
  expect(await context().prisma.period.count({ where: { status: 'CLOSED' } })).toBe(1);
  expect(await context().prisma.auditLog.count({ where: { action: 'PERIOD_CLOSED' } })).toBe(1);
});

it('refuse une clôture hors ordre, répétée ou sautant un mois (409)', async () => {
  await close(2020, 3);
  expect((await close(2020, 5)).status).toBe(409);
  expect((await close(2020, 3)).status).toBe(409);
  expect((await close(2020, 2)).status).toBe(409);
  expect((await close(2020, 4)).status).toBe(201);
});

it('refuse de clôturer le mois courant ou un mois futur (422)', async () => {
  const now = new Date();
  const current = await close(now.getUTCFullYear(), now.getUTCMonth() + 1);
  const future = await close(now.getUTCFullYear() + 1, 1);
  expect([current.status, future.status]).toEqual([422, 422]);
});

it('refuse une première clôture qui laisse des mouvements antérieurs non clôturés (409)', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '1', '1', { occurredAt: '2020-01-10T10:00:00.000Z' });
  expect((await close(2020, 3)).status).toBe(409);
  expect((await close(2020, 1)).status).toBe(201);
});

it('la clôture annuelle clôture tous les mois restants, puis un mouvement est refusé (409)', async () => {
  const world = await seedWorld(context());
  await close(2020, 1);
  const admin = await loginAs(context().app, 'ADMIN');
  const year = await callApi(context(), admin, 'POST', '/periods/close-year', { year: 2020 });
  expect(year.status).toBe(201);
  expect(await context().prisma.period.count({ where: { year: 2020, status: 'CLOSED' } })).toBe(12);
  const late = await receive(context(), world, '1', '1', {
    occurredAt: '2020-11-10T10:00:00.000Z',
  });
  expect(late.status).toBe(409);
  expect(
    (await callApi(context(), admin, 'POST', '/periods/close-year', { year: 2020 })).status,
  ).toBe(409);
});

it('refuse la clôture de l’année en cours (422) et liste les périodes clôturées', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const thisYear = new Date().getUTCFullYear();
  expect(
    (await callApi(context(), admin, 'POST', '/periods/close-year', { year: thisYear })).status,
  ).toBe(422);
  await close(2020, 1);
  const list = await callApi(context(), admin, 'GET', '/periods?year=2020');
  expect(JSON.stringify(list.json)).toContain('"status":"CLOSED"');
});

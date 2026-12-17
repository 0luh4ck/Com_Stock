import { expect, it } from 'vitest';
import { loginAs, type Session } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, rateOf } from './catalog-client.js';

const context = useTestApp();

async function seedCurrencies(): Promise<void> {
  await context().prisma.currency.createMany({
    data: [
      { code: 'XOF', name: 'Franc CFA', decimals: 0, isReference: true },
      { code: 'EUR', name: 'Euro', decimals: 2 },
    ],
  });
}

it('crée une devise (ADMIN) et la refuse au gestionnaire (403)', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const manager = await loginAs(context().app, 'MANAGER');
  const body = { code: 'USD', name: 'Dollar', decimals: 2 };
  expect((await callApi(context(), manager, 'POST', '/currencies', body)).status).toBe(403);
  expect((await callApi(context(), admin, 'POST', '/currencies', body)).status).toBe(201);
  expect((await callApi(context(), admin, 'POST', '/currencies', body)).status).toBe(409);
});

function effectiveAt(manager: Session, at: string) {
  const query = `currencyCode=EUR&at=${at}T00:00:00.000Z`;
  return callApi(context(), manager, 'GET', `/exchange-rates/effective?${query}`);
}

it('historise les taux et renvoie le taux en vigueur à une date donnée', async () => {
  await seedCurrencies();
  const manager = await loginAs(context().app, 'MANAGER');
  const post = (rate: string, effectiveFrom: string) =>
    callApi(context(), manager, 'POST', '/exchange-rates', {
      currencyCode: 'EUR',
      rate,
      effectiveFrom,
    });
  await post('650', '2026-01-01T00:00:00.000Z');
  await post('655.957', '2026-06-01T00:00:00.000Z');
  expect(rateOf(await effectiveAt(manager, '2026-03-01'))).toBe('650');
  expect(rateOf(await effectiveAt(manager, '2026-07-01'))).toBe('655.957');
});

it('refuse un taux pour la devise de référence, nul ou en doublon', async () => {
  await seedCurrencies();
  const manager = await loginAs(context().app, 'MANAGER');
  const post = (body: object) => callApi(context(), manager, 'POST', '/exchange-rates', body);
  const at = '2026-01-01T00:00:00.000Z';
  expect((await post({ currencyCode: 'XOF', rate: '1', effectiveFrom: at })).status).toBe(422);
  expect((await post({ currencyCode: 'EUR', rate: '0', effectiveFrom: at })).status).toBe(400);
  expect((await post({ currencyCode: 'EUR', rate: '650', effectiveFrom: at })).status).toBe(201);
  expect((await post({ currencyCode: 'EUR', rate: '651', effectiveFrom: at })).status).toBe(409);
});

it('valide les paramètres et verrouille la méthode de valorisation après un mouvement', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const put = (key: string, value: string) =>
    callApi(context(), admin, 'PUT', `/settings/${key}`, { value });
  expect((await put('valuation.method', 'LIFO')).status).toBe(422);
  expect((await put('valuation.method', 'FIFO')).status).toBe(200);
  expect((await put('vat.rates', '0,18')).status).toBe(200);
  expect((await put('vat.rates', 'abc')).status).toBe(422);
  expect((await put('currency.reference', 'EUR')).status).toBe(422);
  expect((await put('inconnu', 'x')).status).toBe(400);
});

import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { issue, receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('compte les ruptures et les alertes ouvertes et totalise la valeur du stock', async () => {
  const world = await seedWorld(context());
  await context().prisma.product.update({
    where: { id: world.productId },
    data: { minStock: '5' },
  });
  await receive(context(), world, '10', '100');
  await issue(context(), world, '6');
  const result = await callApi(context(), world.session, 'GET', '/dashboard');
  expect(result.json).toEqual({ stockValue: '400', openAlertCount: 1, outOfStockCount: 0 });
  await issue(context(), world, '4');
  const empty = await callApi(context(), world.session, 'GET', '/dashboard');
  expect(empty.json).toMatchObject({ stockValue: '0', outOfStockCount: 1 });
});

it('masque la valeur du stock aux rôles sans droit de rapport (magasinier)', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const storekeeper = await loginAs(context().app, 'STOREKEEPER');
  const result = await callApi(context(), storekeeper, 'GET', '/dashboard');
  expect(result.json).toMatchObject({ stockValue: null });
  const auditor = await loginAs(context().app, 'AUDITOR');
  expect((await callApi(context(), auditor, 'GET', '/dashboard')).json).toMatchObject({
    stockValue: '1000',
  });
});

it('exige un jeton (401)', async () => {
  const anonymous = await context().app.inject({ method: 'GET', url: '/api/v1/dashboard' });
  expect(anonymous.statusCode).toBe(401);
});

it('recherche un produit par code-barres et un emplacement par code', async () => {
  const world = await seedWorld(context());
  await context().prisma.product.update({
    where: { id: world.productId },
    data: { barcode: '3760000000017' },
  });
  const products = await callApi(context(), world.session, 'GET', '/products?q=3760000000017');
  expect(products.json).toMatchObject({ total: 1 });
  const locations = await callApi(context(), world.session, 'GET', '/locations?q=b2');
  expect(locations.json).toMatchObject({ total: 1 });
});

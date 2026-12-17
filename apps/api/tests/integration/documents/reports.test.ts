import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import {
  countInventory,
  createInventory,
  startInventory,
  validateInventory,
} from '../inventory/support/inventory-actions.js';
import { receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import { download, readPdf, readSheetRows } from './support/read-documents.js';

const context = useTestApp();

it('génère l’état de valorisation Excel avec le coût moyen et la valeur totale', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  await receive(context(), world, '10', '200');
  const file = await download(context(), world.session, '/documents/valuation?format=xlsx');
  const rows = await readSheetRows(file.bytes);
  expect(rows[2]).toEqual(['SKU', 'Désignation', 'Quantité', 'Coût moyen', 'Valeur']);
  expect(rows[3]).toEqual(['P-1', 'Produit', '20', '150', '3000']);
  expect(rows[4]?.[0]).toContain('valeur totale 3000');
});

it('génère l’état de valorisation PDF', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const file = await download(context(), world.session, '/documents/valuation');
  expect((await readPdf(file.bytes)).text).toContain('État de valorisation');
});

it('génère le rapport d’inventaire avec théorique, compté et écart', async () => {
  const world = await seedWorld(context());
  await receive(context(), world, '10', '100');
  const id = await createInventory(context(), world);
  await startInventory(context(), world.session, id);
  const count = { productId: world.productId, locationId: world.binA, quantity: '7' };
  await countInventory(context(), world.session, id, [count]);
  await validateInventory(context(), world.session, id);
  const file = await download(
    context(),
    world.session,
    `/documents/inventory-reports/${id}?format=xlsx`,
  );
  const rows = await readSheetRows(file.bytes);
  expect(rows[3]).toEqual(['P-1', 'Produit', 'B1', '10', '7', '-3']);
});

it('répond 404 pour un inventaire inconnu', async () => {
  const world = await seedWorld(context());
  const unknown = '00000000-0000-4000-8000-000000000000';
  expect(
    (await callApi(context(), world.session, 'GET', `/documents/inventory-reports/${unknown}`))
      .status,
  ).toBe(404);
});

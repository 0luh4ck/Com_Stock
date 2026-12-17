import { expect, it } from 'vitest';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import { issueGroup, receiptGroup, renameProduct } from './support/document-fixtures.js';
import { download, readPdf, readSheetRows } from './support/read-documents.js';

const context = useTestApp();

it('génère un bon de réception PDF relu : titre, référence, ligne produit', async () => {
  const world = await seedWorld(context());
  const group = await receiptGroup(context(), world);
  const file = await download(context(), world.session, `/documents/receipt-notes/${group}`);
  expect([file.status, file.contentType]).toEqual([200, 'application/pdf']);
  expect(file.disposition).toContain('bon-de-reception');
  const pdf = await readPdf(file.bytes);
  expect(pdf.text).toContain('Bon de réception');
  expect(pdf.text).toContain('P-1');
});

it('génère un bon de réception Excel : en-têtes et une ligne de données', async () => {
  const world = await seedWorld(context());
  const group = await receiptGroup(context(), world);
  const url = `/documents/receipt-notes/${group}?format=xlsx`;
  const rows = await readSheetRows((await download(context(), world.session, url)).bytes);
  expect(rows[0]?.[0]).toBe('Bon de réception');
  expect(rows[2]).toEqual([
    'SKU',
    'Désignation',
    'Emplacement',
    'Quantité',
    'Coût unitaire',
    'Valeur',
  ]);
  expect(rows[3]?.slice(0, 4)).toEqual(['P-1', 'Produit', 'B1', '10']);
  expect(rows).toHaveLength(5);
});

it('génère un bon de livraison à partir d’une sortie', async () => {
  const world = await seedWorld(context());
  await receiptGroup(context(), world);
  const group = await issueGroup(context(), world);
  const file = await download(context(), world.session, `/documents/delivery-notes/${group}`);
  expect((await readPdf(file.bytes)).text).toContain('Bon de livraison');
});

it('neutralise les formules des cellules Excel', async () => {
  const world = await seedWorld(context());
  await renameProduct(context(), world, '=cmd|calc');
  const group = await receiptGroup(context(), world);
  const url = `/documents/receipt-notes/${group}?format=xlsx`;
  const rows = await readSheetRows((await download(context(), world.session, url)).bytes);
  expect(rows[3]?.[1]).toBe("'=cmd|calc");
});

it('répond 404 pour une référence inconnue ou du mauvais type, 400 pour un format inconnu', async () => {
  const world = await seedWorld(context());
  const group = await receiptGroup(context(), world);
  expect(
    (await download(context(), world.session, '/documents/receipt-notes/inconnue')).status,
  ).toBe(404);
  expect(
    (await download(context(), world.session, `/documents/delivery-notes/${group}`)).status,
  ).toBe(404);
  expect(
    (await download(context(), world.session, `/documents/receipt-notes/${group}?format=doc`))
      .status,
  ).toBe(400);
});

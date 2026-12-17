import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { csvOf, seedUnit, upload } from './support/import-client.js';

const context = useTestApp();

async function managerSession() {
  await seedUnit(context());
  return loginAs(context().app, 'MANAGER');
}

it('liste toutes les erreurs de ligne sans rien importer', async () => {
  const session = await managerSession();
  const csv =
    'sku,name,unit,vatRate\nA-1,Vis,PCE,0.18\nA-1,Doublon,PCE,0\nA-3,Autre,KG,0\nA-4,Taxe,PCE,5\n';
  const result = await upload(context(), session, 'e.csv', csv);
  expect(result.status).toBe(422);
  expect(result.json).toMatchObject({
    error: {
      details: [
        { row: 3, column: 'sku' },
        { row: 4, column: 'unit' },
        { row: 5, column: 'vatRate' },
      ],
    },
  });
  expect(await context().prisma.product.count()).toBe(0);
});

it('rejette une colonne inconnue ou obligatoire absente', async () => {
  const session = await managerSession();
  const unknown = await upload(context(), session, 'u.csv', 'sku,name,unit,prix\nA,B,PCE,1\n');
  expect(unknown.json).toMatchObject({ error: { details: [{ row: 1, column: 'prix' }] } });
  const missing = await upload(context(), session, 'm.csv', 'sku,name\nA,B\n');
  expect(missing.json).toMatchObject({ error: { details: [{ row: 1, column: 'unit' }] } });
});

it('refuse un SKU déjà présent sans casse (409) et laisse le catalogue intact', async () => {
  const session = await managerSession();
  await upload(context(), session, 'a.csv', csvOf(2));
  const again = await upload(
    context(),
    session,
    'b.csv',
    csvOf(3).replace('SKU-000001', 'sku-000001'),
  );
  expect(again.status).toBe(409);
  expect(await context().prisma.product.count()).toBe(2);
});

it('interdit au magasinier, à l’auditeur et aux anonymes (RBAC)', async () => {
  await seedUnit(context());
  const storekeeper = await loginAs(context().app, 'STOREKEEPER');
  const auditor = await loginAs(context().app, 'AUDITOR');
  expect((await upload(context(), storekeeper, 'a.csv', csvOf(1))).status).toBe(403);
  expect((await upload(context(), auditor, 'a.csv', csvOf(1))).status).toBe(403);
  expect((await upload(context(), null, 'a.csv', csvOf(1))).status).toBe(401);
  expect(await context().prisma.product.count()).toBe(0);
});

it('convertit un code-barres en double en conflit 409 sans rien importer', async () => {
  const session = await managerSession();
  const csv = 'sku,name,unit,barcode\nA-1,Vis,PCE,111\nA-2,Écrou,PCE,111\n';
  const result = await upload(context(), session, 'b.csv', csv);
  expect(result.status).toBe(409);
  expect(await context().prisma.product.count()).toBe(0);
});

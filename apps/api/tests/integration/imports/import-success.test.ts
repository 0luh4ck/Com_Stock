import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { csvOf, seedUnit, upload, xlsxOf } from './support/import-client.js';

const context = useTestApp();

it('importe 50 000 lignes CSV en une transaction avec une entrée d’audit', async () => {
  await seedUnit(context());
  const session = await loginAs(context().app, 'MANAGER');
  const started = Date.now();
  const result = await upload(context(), session, 'catalogue.csv', csvOf(50_000));
  expect(result).toEqual({ status: 201, json: { imported: 50_000 } });
  expect(Date.now() - started).toBeLessThan(30_000);
  expect(await context().prisma.product.count()).toBe(50_000);
  const audit = await context().prisma.auditLog.findFirst({
    where: { action: 'PRODUCTS_IMPORTED' },
  });
  expect(audit?.after).toEqual({ count: 50_000, file: 'catalogue.csv' });
});

it('lit un CSV avec BOM, fins de ligne Windows, guillemets et virgules internes', async () => {
  await seedUnit(context());
  const session = await loginAs(context().app, 'ADMIN');
  const csv = '\uFEFFsku,name,unit\r\nA-1,"Vis, inox ""M6""",pce\r\nA-2,Écrou,PCE\r\n';
  expect((await upload(context(), session, 'a.csv', csv)).status).toBe(201);
  const product = await context().prisma.product.findFirst({ where: { sku: 'A-1' } });
  expect(product?.name).toBe('Vis, inox "M6"');
});

it('importe un fichier Excel et applique les valeurs par défaut', async () => {
  await seedUnit(context());
  const session = await loginAs(context().app, 'MANAGER');
  const file = await xlsxOf([
    ['sku', 'name', 'barcode', 'unit', 'minStock'],
    ['X-1', 'Boulon', '3760000000017', 'PCE', 12],
    ['X-2', 'Rondelle', '', 'PCE', ''],
  ]);
  expect(await upload(context(), session, 'p.xlsx', file)).toEqual({
    status: 201,
    json: { imported: 2 },
  });
  const first = await context().prisma.product.findFirst({ where: { sku: 'X-1' } });
  expect([first?.barcode, first?.minStock.toString()]).toEqual(['3760000000017', '12']);
});

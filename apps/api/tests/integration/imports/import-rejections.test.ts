import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { csvOf, seedUnit, upload, xlsxOf } from './support/import-client.js';

const context = useTestApp();

async function managerSession() {
  await seedUnit(context());
  return loginAs(context().app, 'MANAGER');
}

async function expectRejected(status: number, result: Awaited<ReturnType<typeof upload>>) {
  expect(result.status).toBe(status);
  expect(await context().prisma.product.count()).toBe(0);
}

it('rejette une cellule CSV commençant par un caractère de formule', async () => {
  const session = await managerSession();
  const csv = 'sku,name,unit\nA-1,"=cmd|\' /C calc\'!A0",PCE\nA-2,Ok,PCE\n';
  const result = await upload(context(), session, 'piege.csv', csv);
  await expectRejected(422, result);
  expect(result.json).toMatchObject({
    error: { details: [{ row: 2, column: 'name' }] },
  });
});

it('rejette une cellule Excel contenant une formule', async () => {
  const session = await managerSession();
  const file = await xlsxOf([
    ['sku', 'name', 'unit'],
    ['A-1', { formula: 'SUM(1,1)' }, 'PCE'],
  ]);
  await expectRejected(422, await upload(context(), session, 'piege.xlsx', file));
});

it('rejette une extension falsifiée dans les deux sens et une extension inconnue', async () => {
  const session = await managerSession();
  const real = await xlsxOf([
    ['sku', 'name', 'unit'],
    ['A-1', 'Vis', 'PCE'],
  ]);
  await expectRejected(422, await upload(context(), session, 'faux.csv', real));
  await expectRejected(422, await upload(context(), session, 'faux.xlsx', csvOf(2)));
  await expectRejected(422, await upload(context(), session, 'script.exe', csvOf(2)));
});

it('rejette un contenu binaire ou un encodage invalide présenté comme CSV', async () => {
  const session = await managerSession();
  await expectRejected(
    422,
    await upload(context(), session, 'a.csv', Buffer.from([0x73, 0, 0x6b])),
  );
  await expectRejected(
    422,
    await upload(context(), session, 'a.csv', Buffer.from([0xff, 0xfe, 0x41])),
  );
});

it('rejette un fichier de plus de 20 Mo et un fichier de plus de 100 000 lignes', async () => {
  const session = await managerSession();
  await expectRejected(
    413,
    await upload(context(), session, 'gros.csv', Buffer.alloc(21 * 1024 * 1024, 97)),
  );
  const lines = `sku,name,unit\n${'S,N,PCE\n'.repeat(100_001)}`;
  await expectRejected(422, await upload(context(), session, 'long.csv', lines));
});

import { expect, it } from 'vitest';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import { download } from './support/read-documents.js';

const context = useTestApp();
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47];

it('génère une étiquette produit Code 128 et QR au format PNG, différentes entre elles', async () => {
  const world = await seedWorld(context());
  const base = `/labels/products/${world.productId}`;
  const code = await download(context(), world.session, base);
  const qr = await download(context(), world.session, `${base}?type=QR`);
  expect([code.status, code.contentType]).toEqual([200, 'image/png']);
  expect([...code.bytes.slice(0, 4)]).toEqual(PNG_SIGNATURE);
  expect([...qr.bytes.slice(0, 4)]).toEqual(PNG_SIGNATURE);
  expect(Buffer.from(code.bytes).equals(Buffer.from(qr.bytes))).toBe(false);
});

it('génère une étiquette d’emplacement et refuse un type ou un identifiant inconnu', async () => {
  const world = await seedWorld(context());
  const location = await download(context(), world.session, `/labels/locations/${world.binA}`);
  expect(location.disposition).toContain('WH-B1');
  expect(
    (await download(context(), world.session, `/labels/products/${world.productId}?type=EAN`))
      .status,
  ).toBe(400);
  const unknown = '00000000-0000-4000-8000-000000000000';
  expect((await download(context(), world.session, `/labels/locations/${unknown}`)).status).toBe(
    404,
  );
});

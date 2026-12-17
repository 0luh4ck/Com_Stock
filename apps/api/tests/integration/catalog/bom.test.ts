import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, loginManager } from './catalog-client.js';
import { createProduct } from './catalog-data.js';

const context = useTestApp();

async function setComponents(kit: string, components: readonly [string, string][]) {
  const manager = await loginManager(context());
  const body = {
    components: components.map(([componentId, quantity]) => ({ componentId, quantity })),
  };
  return callApi(context(), manager, 'PUT', `/products/${kit}/components`, body);
}

it('enregistre une nomenclature et la restitue dans la fiche produit', async () => {
  const manager = await loginManager(context());
  const kit = await createProduct(context(), manager, 'KIT', { isKit: true });
  const part = await createProduct(context(), manager, 'PART');
  const result = await setComponents(kit, [[part, '2']]);
  const detail = await callApi(context(), manager, 'GET', `/products/${kit}`);
  expect(result.status).toBe(200);
  expect(JSON.stringify(detail.json)).toContain('"componentId"');
});

it('refuse un composant sur un produit qui n’est pas un kit (422)', async () => {
  const manager = await loginManager(context());
  const plain = await createProduct(context(), manager, 'PLAIN');
  const part = await createProduct(context(), manager, 'PART');
  expect((await setComponents(plain, [[part, '1']])).status).toBe(422);
});

it('refuse un cycle dans la nomenclature (422)', async () => {
  const manager = await loginManager(context());
  const a = await createProduct(context(), manager, 'KA', { isKit: true });
  const b = await createProduct(context(), manager, 'KB', { isKit: true });
  expect((await setComponents(a, [[b, '1']])).status).toBe(200);
  expect((await setComponents(b, [[a, '1']])).status).toBe(422);
  expect((await setComponents(a, [[a, '1']])).status).toBe(422);
});

it('refuse une profondeur supérieure à 5 (422)', async () => {
  const manager = await loginManager(context());
  const kits: string[] = [];
  for (let level = 0; level < 7; level += 1) {
    kits.push(await createProduct(context(), manager, `L${level}`, { isKit: true }));
  }
  const statuses: number[] = [];
  for (let level = 5; level >= 0; level -= 1) {
    const child = kits[level + 1];
    const parent = kits[level];
    if (child && parent) statuses.push((await setComponents(parent, [[child, '1']])).status);
  }
  expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
  expect(statuses[5]).toBe(422);
});

it('refuse une quantité nulle ou négative (400)', async () => {
  const manager = await loginManager(context());
  const kit = await createProduct(context(), manager, 'K', { isKit: true });
  const part = await createProduct(context(), manager, 'P');
  expect((await setComponents(kit, [[part, '0']])).status).toBe(400);
  expect((await setComponents(kit, [[part, '-1']])).status).toBe(400);
});

it('refuse un facteur de conditionnement nul ou négatif (400)', async () => {
  const manager = await loginManager(context());
  const product = await createProduct(context(), manager, 'U');
  const unit = await context().prisma.unit.create({ data: { code: 'CTN', name: 'Carton' } });
  const send = (factor: string) =>
    callApi(context(), manager, 'PUT', `/products/${product}/units`, {
      units: [{ unitId: unit.id, factor }],
    });
  expect([(await send('0')).status, (await send('-2')).status, (await send('24')).status]).toEqual([
    400, 400, 200,
  ]);
});

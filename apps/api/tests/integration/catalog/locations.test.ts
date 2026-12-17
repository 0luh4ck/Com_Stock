import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, idOf, loginManager } from './catalog-client.js';
import { createEntity } from './catalog-data.js';

const context = useTestApp();

async function create(type: string, code: string, warehouseId: string, parentId: string | null) {
  const manager = await loginManager(context());
  const payload = { warehouseId, parentId, type, code, name: code };
  return callApi(context(), manager, 'POST', '/locations', payload);
}

async function warehouse(): Promise<string> {
  const manager = await loginManager(context());
  return createEntity(context(), manager, '/warehouses', { code: 'WH', name: 'WH' });
}

it('construit la hiérarchie entrepôt, zone, allée, bac', async () => {
  const wh = await warehouse();
  const zone = await create('ZONE', 'Z1', wh, null);
  const zoneId = idOf(zone);
  const aisle = await create('AISLE', 'A1', wh, zoneId);
  const aisleId = idOf(aisle);
  const bin = await create('BIN', 'B1', wh, aisleId);
  expect([zone.status, aisle.status, bin.status]).toEqual([201, 201, 201]);
});

it('refuse une hiérarchie invalide (422) : bac sans parent, zone avec parent', async () => {
  const wh = await warehouse();
  const orphanBin = await create('BIN', 'B1', wh, null);
  const zone = await create('ZONE', 'Z1', wh, null);
  const nested = await create('ZONE', 'Z2', wh, idOf(zone));
  expect([orphanBin.status, nested.status]).toEqual([422, 422]);
});

it('refuse un code d’emplacement dupliqué dans le même entrepôt (409)', async () => {
  const wh = await warehouse();
  await create('ZONE', 'Z1', wh, null);
  expect((await create('ZONE', 'Z1', wh, null)).status).toBe(409);
});

it('refuse d’archiver un entrepôt ou un emplacement encore actif (409)', async () => {
  const manager = await loginManager(context());
  const wh = await warehouse();
  const zone = await create('ZONE', 'Z1', wh, null);
  const zoneId = idOf(zone);
  await create('AISLE', 'A1', wh, zoneId);
  expect((await callApi(context(), manager, 'DELETE', `/locations/${zoneId}`)).status).toBe(409);
  expect((await callApi(context(), manager, 'DELETE', `/warehouses/${wh}`)).status).toBe(409);
});

it('refuse un emplacement dans un entrepôt archivé (422)', async () => {
  const manager = await loginManager(context());
  const wh = await warehouse();
  await callApi(context(), manager, 'DELETE', `/warehouses/${wh}`);
  expect((await create('ZONE', 'Z1', wh, null)).status).toBe(422);
});

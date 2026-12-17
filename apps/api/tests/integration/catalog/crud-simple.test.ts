import { expect, it } from 'vitest';
import { z } from 'zod';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, loginManager } from './catalog-client.js';

const context = useTestApp();
const listSchema = z.object({
  items: z.array(z.record(z.string(), z.unknown())),
  total: z.number(),
});

const CASES = [
  {
    path: '/units',
    create: { code: 'kg', name: 'Kilogramme' },
    patch: { name: 'Kilo' },
    duplicate: { code: 'KG', name: 'Autre' },
  },
  {
    path: '/parties',
    create: { code: 'F-01', name: 'Fournisseur', type: 'SUPPLIER' },
    patch: { name: 'Fournisseur 2' },
    duplicate: { code: 'F-01', name: 'Autre', type: 'SUPPLIER' },
  },
  {
    path: '/warehouses',
    create: { code: 'WH1', name: 'Entrepôt' },
    patch: { name: 'Entrepôt 2' },
    duplicate: { code: 'WH1', name: 'Autre' },
  },
] as const;

it.each(CASES)(
  'CRUD complet sur $path : création, lecture, liste, modification, archivage',
  async (entry) => {
    const manager = await loginManager(context());
    const created = await callApi(context(), manager, 'POST', entry.path, entry.create);
    const id = z.object({ id: z.uuid() }).parse(created.json).id;
    const read = await callApi(context(), manager, 'GET', `${entry.path}/${id}`);
    const list = listSchema.parse((await callApi(context(), manager, 'GET', entry.path)).json);
    const patched = await callApi(context(), manager, 'PATCH', `${entry.path}/${id}`, entry.patch);
    const archived = await callApi(context(), manager, 'DELETE', `${entry.path}/${id}`);
    const gone = await callApi(context(), manager, 'GET', `${entry.path}/${id}`);
    expect([created.status, read.status, patched.status, archived.status, gone.status]).toEqual([
      201, 200, 200, 204, 404,
    ]);
    expect(list.total).toBe(1);
  },
);

it.each(CASES)('refuse un code dupliqué sur $path avec 409', async (entry) => {
  const manager = await loginManager(context());
  await callApi(context(), manager, 'POST', entry.path, entry.create);
  const duplicate = await callApi(context(), manager, 'POST', entry.path, entry.duplicate);
  expect(duplicate.status).toBe(409);
});

it.each(CASES)('rejette un champ inconnu et un corps vide sur $path avec 400', async (entry) => {
  const manager = await loginManager(context());
  const unknown = await callApi(context(), manager, 'POST', entry.path, {
    ...entry.create,
    hack: 1,
  });
  const empty = await callApi(context(), manager, 'POST', entry.path, {});
  expect([unknown.status, empty.status]).toEqual([400, 400]);
});

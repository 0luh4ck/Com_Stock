import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { post, receive } from './support/stock-actions.js';
import { seedWorld, type StockWorld } from './support/stock-setup.js';
import { levelOf, valuationOf } from './support/stock-queries.js';

const context = useTestApp();

function party(code: string, type: 'SUPPLIER' | 'CUSTOMER') {
  return context().prisma.party.create({ data: { code, name: code, type } });
}

function sendReturn(world: StockWorld, url: string, partyId: string) {
  const body = { productId: world.productId, locationId: world.binA, quantity: '2', partyId };
  return post(context(), world, url, body);
}

it('retour fournisseur : sortie rattachée à un fournisseur, refus d’un client', async () => {
  const world = await seedWorld(context());
  const [supplier, customer] = [await party('F1', 'SUPPLIER'), await party('C1', 'CUSTOMER')];
  await receive(context(), world, '10', '20');
  const statuses = [
    (await sendReturn(world, 'supplier-returns', supplier.id)).status,
    (await sendReturn(world, 'supplier-returns', customer.id)).status,
  ];
  expect(statuses).toEqual([201, 422]);
  expect(await levelOf(context(), world.productId, world.binA)).toBe('8');
});

it('refuse un retour vers un tiers archivé (422)', async () => {
  const world = await seedWorld(context());
  const supplier = await party('F1', 'SUPPLIER');
  await receive(context(), world, '10', '20');
  await context().prisma.party.update({
    where: { id: supplier.id },
    data: { deletedAt: new Date() },
  });
  expect((await sendReturn(world, 'supplier-returns', supplier.id)).status).toBe(422);
});

it('retour client : entrée au coût moyen courant lorsque le coût n’est pas fourni', async () => {
  const world = await seedWorld(context());
  const customer = await party('C1', 'CUSTOMER');
  await receive(context(), world, '10', '30');
  expect((await sendReturn(world, 'customer-returns', customer.id)).status).toBe(201);
  expect(await valuationOf(context(), world.productId)).toEqual({ quantity: '12', value: '360' });
});

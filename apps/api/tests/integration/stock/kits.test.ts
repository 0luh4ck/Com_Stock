import { expect, it } from 'vitest';
import { useTestApp } from '../support/use-test-app.js';
import { post, receive } from './support/stock-actions.js';
import { seedWorld, type StockWorld } from './support/stock-setup.js';
import { levelOf } from './support/stock-queries.js';

const context = useTestApp();

async function seedKit(world: StockWorld) {
  const { prisma } = context();
  const base = { baseUnitId: world.unitId };
  const kit = await prisma.product.create({
    data: { sku: 'KIT', name: 'Kit', isKit: true, ...base },
  });
  const second = await prisma.product.create({ data: { sku: 'P-2', name: 'Second', ...base } });
  await prisma.bomComponent.createMany({
    data: [
      { kitId: kit.id, componentId: world.productId, quantity: '2' },
      { kitId: kit.id, componentId: second.id, quantity: '3' },
    ],
  });
  return { kitId: kit.id, secondId: second.id };
}

function issueKit(world: StockWorld, kitId: string, quantity: string) {
  return post(context(), world, 'kit-issues', { kitId, locationId: world.binA, quantity });
}

async function levels(world: StockWorld, secondId: string) {
  return [
    await levelOf(context(), world.productId, world.binA),
    await levelOf(context(), secondId, world.binA),
  ];
}

it('la sortie d’un kit décrémente chaque composant atomiquement, avec audit du kit', async () => {
  const world = await seedWorld(context());
  const { kitId, secondId } = await seedKit(world);
  await receive(context(), world, '10', '5');
  await receive(context(), world, '10', '5', { productId: secondId });
  expect((await issueKit(world, kitId, '2')).status).toBe(201);
  expect(await levels(world, secondId)).toEqual(['6', '4']);
  const audits = await context().prisma.auditLog.count({
    where: { action: 'STOCK_KIT_ISSUED', entityId: kitId },
  });
  expect(audits).toBe(1);
});

it('un composant manquant annule tout : aucun mouvement ni stock modifié (409)', async () => {
  const world = await seedWorld(context());
  const { kitId, secondId } = await seedKit(world);
  await receive(context(), world, '10', '5');
  await receive(context(), world, '5', '5', { productId: secondId });
  expect((await issueKit(world, kitId, '2')).status).toBe(409);
  expect(await levels(world, secondId)).toEqual(['10', '5']);
  expect(await context().prisma.stockMovement.count({ where: { type: 'OUT' } })).toBe(0);
});

it('refuse un produit qui n’est pas un kit ou un kit sans composants (422)', async () => {
  const world = await seedWorld(context());
  const data = { sku: 'K0', name: 'K0', baseUnitId: world.unitId, isKit: true };
  const empty = await context().prisma.product.create({ data });
  expect((await issueKit(world, world.productId, '1')).status).toBe(422);
  expect((await issueKit(world, empty.id, '1')).status).toBe(422);
});

import { expect, it } from 'vitest';
import { issue, receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import { listAlerts, setMinimum } from './support/alert-actions.js';

const context = useTestApp();

async function worldWithStock(minimum: string) {
  const world = await seedWorld(context());
  await setMinimum(context(), world, minimum);
  await receive(context(), world, '10', '100');
  return world;
}

it('ouvre une alerte quand une sortie passe sous le seuil', async () => {
  const world = await worldWithStock('5');
  expect((await listAlerts(context(), world)).total).toBe(0);
  await issue(context(), world, '6');
  const { items } = await listAlerts(context(), world);
  expect(items).toEqual([{ status: 'OPEN', quantityAtOpen: '4', threshold: '5' }]);
});

it('ne crée qu’une alerte ouverte par couple produit / emplacement', async () => {
  const world = await worldWithStock('5');
  await issue(context(), world, '6');
  await issue(context(), world, '1');
  expect((await listAlerts(context(), world, '?status=OPEN')).total).toBe(1);
});

it('résout l’alerte au retour au-dessus du seuil puis en rouvre une nouvelle', async () => {
  const world = await worldWithStock('5');
  await issue(context(), world, '6');
  await receive(context(), world, '10', '100');
  expect((await listAlerts(context(), world, '?status=RESOLVED')).total).toBe(1);
  expect((await listAlerts(context(), world, '?status=OPEN')).total).toBe(0);
  await issue(context(), world, '14');
  expect((await listAlerts(context(), world)).total).toBe(2);
});

it('n’alerte pas avec un seuil nul et utilise le seuil de l’emplacement en priorité', async () => {
  const world = await worldWithStock('0');
  await issue(context(), world, '9');
  expect((await listAlerts(context(), world)).total).toBe(0);
  await context().prisma.stockLevel.updateMany({ data: { minThreshold: '3' } });
  await issue(context(), world, '0.5');
  expect((await listAlerts(context(), world)).items[0]?.threshold).toBe('3');
});

it('une sortie refusée (stock insuffisant) ne crée aucune alerte', async () => {
  const world = await worldWithStock('5');
  expect((await issue(context(), world, '11')).status).toBe(409);
  expect((await listAlerts(context(), world)).total).toBe(0);
});

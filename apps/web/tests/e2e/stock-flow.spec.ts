import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, goTo, signIn, submitMovement } from './support';

test('réception, sortie sous le seuil, puis alerte', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await submitMovement(page, 'Entrée', { sku: 'HUILE-5L', quantity: '5', unitCost: '5200' });
  await expect(page.getByText('Entrée enregistrée')).toBeVisible();
  await submitMovement(page, 'Sortie', { sku: 'HUILE-5L', quantity: '60' });
  await expect(page.getByText('Sortie enregistrée')).toBeVisible();
  await goTo(page, 'Alertes');
  await expect(page.getByText('5 / 10')).toBeVisible();
});

test('sortie supérieure au stock refusée', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await submitMovement(page, 'Sortie', { sku: 'VIS-M6-20', quantity: '99999' });
  await expect(page.getByRole('alert')).toContainText(/insuffisant/i);
});

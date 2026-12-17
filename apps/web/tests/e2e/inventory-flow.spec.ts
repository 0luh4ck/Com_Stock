import { expect, test } from '@playwright/test';
import { runAction } from './actions';
import { ADMIN_EMAIL, BIN_LABEL, goTo, signIn } from './support';

const COUNT = [
  { label: 'Inventaire' },
  { label: 'Produit', pick: 'VIS-M6-20' },
  { label: 'Emplacement', pick: BIN_LABEL },
  { label: 'Quantité comptée', text: '490' },
];

test('inventaire : création, comptage, validation', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await goTo(page, 'Inventaires');
  await runAction(page, 'Créer un inventaire', [{ label: 'Entrepôt' }]);
  await expect(page.getByText('Inventaire créé')).toBeVisible();
  await runAction(page, 'Démarrer le comptage', [{ label: 'Inventaire' }]);
  await expect(page.getByText('Comptage démarré')).toBeVisible();
  await runAction(page, 'Saisir un comptage', COUNT);
  await expect(page.getByText('Comptage enregistré')).toBeVisible();
  await runAction(page, 'Valider l’inventaire', [{ label: 'Inventaire' }]);
  await expect(page.getByText('Inventaire validé')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Validé' })).toBeVisible();
});

import { expect, test } from '@playwright/test';
import { runAction } from './actions';
import { ADMIN_EMAIL, BIN_LABEL, goTo, signIn } from './support';

const SUPPLIER_RETURN = [
  { label: 'Produit', pick: 'VIS-M6-20' },
  { label: 'Emplacement', pick: BIN_LABEL },
  { label: 'Fournisseur' },
  { label: 'Quantité', text: '1' },
];

test('retour fournisseur depuis l’écran des mouvements', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await goTo(page, 'Mouvements');
  await runAction(page, 'Retourner au fournisseur', SUPPLIER_RETURN);
  await expect(page.getByText('Retour fournisseur enregistré')).toBeVisible();
});

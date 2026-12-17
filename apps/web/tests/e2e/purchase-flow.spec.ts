import { expect, test } from '@playwright/test';
import { runAction } from './actions';
import { ADMIN_EMAIL, BIN_LABEL, goTo, signIn } from './support';

const CREATE = [
  { label: 'Fournisseur' },
  { label: 'Produit', pick: 'ECR-M6' },
  { label: 'Quantité', text: '10' },
  { label: 'Coût unitaire', text: '8' },
];

const RECEIVE = [
  { label: 'Bon de commande' },
  { label: 'Ligne' },
  { label: 'Emplacement', pick: BIN_LABEL },
  { label: 'Quantité reçue', text: '10' },
];

test('achat : création, commande, réception', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await goTo(page, 'Achats');
  await runAction(page, 'Créer un bon de commande', CREATE);
  await expect(page.getByText('Bon de commande créé')).toBeVisible();
  await runAction(page, 'Passer la commande', [{ label: 'Bon de commande' }]);
  await expect(page.getByText('Commande passée')).toBeVisible();
  await runAction(page, 'Réceptionner une ligne', RECEIVE);
  await expect(page.getByText('Réception enregistrée')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Reçu', exact: true })).toBeVisible();
});

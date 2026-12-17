import { expect, test } from '@playwright/test';
import { runAction } from './actions';
import { ADMIN_EMAIL, goTo, signIn } from './support';

const PARTY = [
  { label: 'Type', choice: 'CUSTOMER' },
  { label: 'Code', text: 'CLI-9' },
  { label: 'Nom', text: 'Client neuf' },
];

const USER = [
  { label: 'Adresse e-mail', text: 'nouveau@stock.local' },
  { label: 'Nom affiché', text: 'Nouvel utilisateur' },
  { label: 'Rôle', choice: 'AUDITOR' },
  { label: 'Mot de passe', text: 'Mot-de-passe-solide-42' },
];

test('tiers : création', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await goTo(page, 'Tiers');
  await runAction(page, 'Créer un tiers', PARTY);
  await expect(page.getByText('Tiers créé')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'CLI-9' })).toBeVisible();
});

test('utilisateurs : création', async ({ page }) => {
  await signIn(page, ADMIN_EMAIL);
  await goTo(page, 'Utilisateurs');
  await runAction(page, 'Créer un utilisateur', USER);
  await expect(page.getByText('Utilisateur créé')).toBeVisible();
  await expect(page.getByRole('cell', { name: 'nouveau@stock.local' })).toBeVisible();
});

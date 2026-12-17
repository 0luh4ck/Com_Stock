import { expect, type Locator, type Page } from '@playwright/test';

export const ADMIN_EMAIL = process.env['SEED_ADMIN_EMAIL'] ?? '';
export const PASSWORD = process.env['SEED_DEFAULT_PASSWORD'] ?? '';
export const BIN_LABEL = 'Z1-A1-B01';

export async function signIn(page: Page, email: string): Promise<void> {
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();
}

export async function goTo(page: Page, label: string): Promise<void> {
  const menu = page.getByRole('navigation', { name: 'Navigation principale' });
  await menu.getByRole('link', { name: label, exact: true }).click();
}

export async function pickOption(scope: Locator, label: string, search: string): Promise<void> {
  await scope.getByLabel(label, { exact: true }).fill(search);
  const select = scope.getByLabel(`${label}, résultats`);
  const option = select.locator('option', { hasText: search }).first();
  await expect(option).toBeAttached();
  await select.selectOption({ label: (await option.textContent()) ?? '' });
}

export async function submitMovement(
  page: Page,
  kind: 'Entrée' | 'Sortie',
  fields: { readonly sku: string; readonly quantity: string; readonly unitCost?: string },
): Promise<void> {
  await goTo(page, 'Mouvements');
  await page.getByRole('button', { name: kind, exact: true }).click();
  const form = page.locator('form:not([aria-label])');
  await pickOption(form, 'Produit', fields.sku);
  await pickOption(form, 'Emplacement', BIN_LABEL);
  await form.getByLabel('Quantité').fill(fields.quantity);
  if (fields.unitCost) await form.getByLabel('Coût unitaire').fill(fields.unitCost);
  await form.getByRole('button', { name: 'Enregistrer' }).click();
}

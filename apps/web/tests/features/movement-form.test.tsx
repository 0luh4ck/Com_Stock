import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { MovementForm } from '@/features/movements/components/movement-form';
import { BIN_ID, PRODUCT_ID, stubMovementApi } from '../lib/movement-fixtures';

function renderForm(kind: 'receipts' | 'issues') {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MovementForm kind={kind} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function pickBoth(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('option', { name: 'SKU-1 — Vis' });
  await screen.findByRole('option', { name: 'B1 — Bac 1' });
  await user.selectOptions(screen.getByLabelText('Produit, résultats'), PRODUCT_ID);
  await user.selectOptions(screen.getByLabelText('Emplacement, résultats'), BIN_ID);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it('refuse un formulaire vide en reliant chaque erreur à son champ', async () => {
  stubMovementApi([]);
  const user = renderForm('receipts');
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Sélectionnez un produit.')).toBeInTheDocument();
  expect(screen.getByText('Sélectionnez un emplacement.')).toBeInTheDocument();
  expect(screen.getByLabelText('Quantité')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Coût unitaire')).toHaveAttribute('aria-invalid', 'true');
});

it('envoie une entrée avec le coût unitaire', async () => {
  const posts: string[] = [];
  stubMovementApi(posts);
  const user = renderForm('receipts');
  await pickBoth(user);
  await user.type(screen.getByLabelText('Quantité'), '10');
  await user.type(screen.getByLabelText('Coût unitaire'), '250');
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
  await waitFor(() => {
    expect(posts).toHaveLength(1);
  });
  expect(posts[0]).toContain('/movements/receipts');
  expect(posts[0]).toContain('"unitCost":"250"');
});

it('n’affiche pas le coût unitaire pour une sortie et refuse une quantité nulle', async () => {
  const posts: string[] = [];
  stubMovementApi(posts);
  const user = renderForm('issues');
  expect(screen.queryByLabelText('Coût unitaire')).not.toBeInTheDocument();
  await pickBoth(user);
  await user.type(screen.getByLabelText('Quantité'), '0');
  await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText(/strictement positive/)).toBeInTheDocument();
  expect(posts).toHaveLength(0);
});

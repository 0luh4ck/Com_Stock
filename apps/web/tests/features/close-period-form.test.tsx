import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ClosePeriodForm } from '@/features/periods/components/close-period-form';
import { jsonResponse } from '../lib/fake-api';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderForm() {
  const posts: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      posts.push(`${init?.method ?? 'GET'} ${url}`);
      const period = { year: 2026, month: 11, status: 'CLOSED', closedAt: null, closedById: null };
      return Promise.resolve(jsonResponse(201, period));
    }),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ClosePeriodForm />
    </QueryClientProvider>,
  );
  return { posts, user: userEvent.setup() };
}

it('refuse un mois hors bornes sans demander de confirmation', async () => {
  const { posts, user } = renderForm();
  await user.type(screen.getByLabelText('Année'), '2026');
  await user.type(screen.getByLabelText('Mois (1 à 12)'), '13');
  await user.click(screen.getByRole('button', { name: 'Clôturer la période' }));
  expect(await screen.findByText('Valeur invalide.')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(posts).toHaveLength(0);
});

it('n’envoie la clôture qu’après confirmation dans la fenêtre', async () => {
  const { posts, user } = renderForm();
  await user.type(screen.getByLabelText('Année'), '2026');
  await user.type(screen.getByLabelText('Mois (1 à 12)'), '11');
  await user.click(screen.getByRole('button', { name: 'Clôturer la période' }));
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
  expect(posts).toHaveLength(0);
  await user.click(screen.getByRole('button', { name: 'Clôturer' }));
  await waitFor(() => {
    expect(posts).toContain('POST /api/v1/periods/close');
  });
});

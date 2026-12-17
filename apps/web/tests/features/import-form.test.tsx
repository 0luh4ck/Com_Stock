import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ImportForm } from '@/features/imports/components/import-form';
import { jsonResponse } from '../lib/fake-api';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderForm(reply: Response) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return Promise.resolve(reply);
    }),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ImportForm />
    </QueryClientProvider>,
  );
  return { calls, user: userEvent.setup({ applyAccept: false }) };
}

async function choose(user: ReturnType<typeof userEvent.setup>, name: string, size = 10) {
  const file = new File(['x'.repeat(size)], name, { type: 'text/csv' });
  await user.upload(screen.getByLabelText(/Fichier du catalogue/), file);
  await user.click(screen.getByRole('button', { name: 'Importer' }));
}

it('envoie le fichier brut avec son nom et affiche le nombre de produits importés', async () => {
  const { calls, user } = renderForm(jsonResponse(201, { imported: 3 }));
  await choose(user, 'catalogue 2026.csv');
  expect(await screen.findByRole('status')).toHaveTextContent('3 produits importés.');
  expect(calls[0]?.url).toBe('/api/v1/imports/products?filename=catalogue%202026.csv');
  expect(calls[0]?.init?.body).toBeInstanceOf(File);
});

it('affiche les erreurs de ligne renvoyées par l’API', async () => {
  const body = {
    error: {
      code: 'UNPROCESSABLE',
      message: 'Import refusé : 1 erreur(s)',
      details: [{ row: 4, column: 'unit', message: 'Unité inconnue' }],
    },
  };
  const { user } = renderForm(jsonResponse(422, body));
  await choose(user, 'a.csv');
  expect(await screen.findByRole('alert')).toHaveTextContent('Import refusé');
  expect(screen.getByRole('list', { name: 'Erreurs de l’import' })).toHaveTextContent(
    'Ligne 4unitUnité inconnue',
  );
});

it('refuse localement une extension inconnue sans appeler l’API', async () => {
  const { calls, user } = renderForm(jsonResponse(201, { imported: 0 }));
  await choose(user, 'script.exe');
  expect(await screen.findByRole('alert')).toHaveTextContent('.csv ou .xlsx');
  expect(calls).toHaveLength(0);
});

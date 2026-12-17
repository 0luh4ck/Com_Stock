import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ResourcePage } from '@/components/data/resource-page';
import { USERS_CONFIG } from '@/features/users/components/users-config';
import { jsonResponse, session } from '../lib/fake-api';
import { WithRole } from '../lib/session-fixtures';

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderUsers() {
  const user = session('t', 'MANAGER').user;
  const fetchStub = vi.fn(() =>
    Promise.resolve(jsonResponse(200, { items: [user], page: 1, pageSize: 50, total: 1 })),
  );
  vi.stubGlobal('fetch', fetchStub);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WithRole role="MANAGER">
        <ResourcePage config={USERS_CONFIG} />
      </WithRole>
    </QueryClientProvider>,
  );
  return fetchStub;
}

it('affiche la liste paginée avec les libellés de rôle et sans paramètre de recherche', async () => {
  const fetchStub = renderUsers();
  expect(await screen.findByText('Gestionnaire de stock')).toBeInTheDocument();
  expect(screen.getByText('Oui')).toBeInTheDocument();
  expect(screen.getByText('Page 1 / 1 · 1 résultats')).toBeInTheDocument();
  expect(fetchStub.mock.calls[0]).toEqual(['/api/v1/users?page=1&pageSize=50', expect.anything()]);
  expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
});

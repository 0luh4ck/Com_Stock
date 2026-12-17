import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { SearchTrigger } from '@/features/search/components/search-trigger';
import { jsonResponse } from '../lib/fake-api';

const ID = '0192a284-f618-7458-8ae3-35dae5e183b6';
const product = {
  id: ID,
  sku: 'SKU-9',
  name: 'Écrou',
  barcode: null,
  baseUnitId: ID,
  isKit: false,
  minStock: '0',
  vatRate: '0',
};
const page = (items: unknown[]) => ({ items, page: 1, pageSize: 8, total: items.length });

function renderTrigger() {
  const fetchStub = vi.fn((url: string) =>
    Promise.resolve(jsonResponse(200, page(url.includes('/products') ? [product] : []))),
  );
  vi.stubGlobal('fetch', fetchStub);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <SearchTrigger />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { fetchStub, user: userEvent.setup() };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it('s’ouvre avec Ctrl+K et affiche les produits trouvés côté serveur', async () => {
  const { fetchStub, user } = renderTrigger();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.keyboard('{Control>}k{/Control}');
  await user.type(await screen.findByPlaceholderText(/code-barres/), 'ecr');
  expect(await screen.findByText('SKU-9')).toBeInTheDocument();
  expect(fetchStub.mock.calls.map(([url]) => url)).toContain(
    '/api/v1/products?q=ecr&page=1&pageSize=8',
  );
});

it('se ferme avec Ctrl+K une seconde fois', async () => {
  const { user } = renderTrigger();
  await user.keyboard('{Control>}k{/Control}');
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
  await user.keyboard('{Control>}k{/Control}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

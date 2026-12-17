import { vi } from 'vitest';
import { jsonResponse } from './fake-api';

export const PRODUCT_ID = '0192a284-f618-7458-8ae3-35dae5e183b6';
export const BIN_ID = '0192a284-f618-7458-8ae3-35dae5e183b7';

const PRODUCT = {
  id: PRODUCT_ID,
  sku: 'SKU-1',
  name: 'Vis',
  barcode: null,
  baseUnitId: PRODUCT_ID,
  isKit: false,
  minStock: '0',
  vatRate: '0',
};

const BIN = {
  id: BIN_ID,
  warehouseId: BIN_ID,
  parentId: null,
  type: 'BIN',
  code: 'B1',
  name: 'Bac 1',
};

function page(items: unknown[]) {
  return { items, page: 1, pageSize: 20, total: items.length };
}

function recordPost(posts: string[], url: string, init: RequestInit): Response {
  const body = typeof init.body === 'string' ? init.body : '';
  posts.push(`${url} ${body}`);
  return jsonResponse(201, { groupReference: 'g', movements: [] });
}

export function stubMovementApi(posts: string[]): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (init?.method === 'POST') return Promise.resolve(recordPost(posts, url, init));
      const items = url.includes('/locations') ? [BIN] : [PRODUCT];
      return Promise.resolve(jsonResponse(200, page(items)));
    }),
  );
}

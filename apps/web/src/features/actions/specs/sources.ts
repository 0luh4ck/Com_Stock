import type { RemoteSource } from '../api/action-types';

const CODE_NAME = '{code} — {name}';

export const PRODUCT: RemoteSource = { path: '/products', label: '{sku} — {name}' };
export const KIT: RemoteSource = { ...PRODUCT, query: { isKit: 'true' } };
export const BIN: RemoteSource = { path: '/locations', label: CODE_NAME, query: { type: 'BIN' } };
export const WAREHOUSE: RemoteSource = { path: '/warehouses', label: CODE_NAME, searchable: false };
export const SUPPLIER: RemoteSource = {
  path: '/parties',
  label: CODE_NAME,
  query: { type: 'SUPPLIER' },
};
export const CUSTOMER: RemoteSource = { ...SUPPLIER, query: { type: 'CUSTOMER' } };
export const INVENTORY: RemoteSource = {
  path: '/inventories',
  label: '{number} ({status})',
  searchable: false,
};
export const ORDER: RemoteSource = {
  path: '/purchase-orders',
  label: '{number} ({status})',
  searchable: false,
};
export const USER: RemoteSource = {
  path: '/users',
  label: '{displayName} ({email})',
  searchable: false,
};
export const ORDER_LINE: RemoteSource = {
  path: '/purchase-orders/:orderId',
  itemsKey: 'lines',
  dependsOn: 'orderId',
  label: 'commandé {quantityOrdered}, déjà reçu {quantityReceived}, coût {unitCost}',
};

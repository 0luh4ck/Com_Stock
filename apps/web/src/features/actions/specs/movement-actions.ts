import type { ActionSpec, FieldSpec } from '../api/action-types';
import { BIN, CUSTOMER, KIT, PRODUCT, SUPPLIER } from './sources';

const product: FieldSpec = { name: 'productId', label: 'Produit', kind: 'remote', source: PRODUCT };
const bin: FieldSpec = { name: 'locationId', label: 'Emplacement', kind: 'remote', source: BIN };
const quantity: FieldSpec = { name: 'quantity', label: 'Quantité', kind: 'decimal' };
const same = (...names: string[]) => Object.fromEntries(names.map((name) => [name, name]));

export const MOVEMENT_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'transfer',
    title: 'Transférer du stock',
    permission: 'STOCK_MOVE',
    method: 'POST',
    path: '/movements/transfers',
    fields: [
      product,
      { ...bin, name: 'fromLocationId', label: 'Emplacement source' },
      { ...bin, name: 'toLocationId', label: 'Emplacement de destination' },
      quantity,
    ],
    body: same('productId', 'fromLocationId', 'toLocationId', 'quantity'),
    success: 'Transfert enregistré',
  },
  {
    id: 'supplier-return',
    title: 'Retourner au fournisseur',
    permission: 'STOCK_MOVE',
    method: 'POST',
    path: '/movements/supplier-returns',
    fields: [
      product,
      bin,
      { name: 'partyId', label: 'Fournisseur', kind: 'remote', source: SUPPLIER },
      quantity,
    ],
    body: same('productId', 'locationId', 'partyId', 'quantity'),
    success: 'Retour fournisseur enregistré',
  },
  {
    id: 'customer-return',
    title: 'Enregistrer un retour client',
    permission: 'STOCK_MOVE',
    method: 'POST',
    path: '/movements/customer-returns',
    fields: [
      product,
      bin,
      { name: 'partyId', label: 'Client', kind: 'remote', source: CUSTOMER },
      quantity,
    ],
    body: same('productId', 'locationId', 'partyId', 'quantity'),
    success: 'Retour client enregistré',
  },
  {
    id: 'kit-issue',
    title: 'Sortir un kit',
    permission: 'STOCK_MOVE',
    method: 'POST',
    path: '/movements/kit-issues',
    fields: [{ name: 'kitId', label: 'Kit', kind: 'remote', source: KIT }, bin, quantity],
    body: same('kitId', 'locationId', 'quantity'),
    success: 'Sortie de kit enregistrée',
  },
];

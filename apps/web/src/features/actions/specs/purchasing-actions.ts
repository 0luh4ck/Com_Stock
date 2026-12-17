import type { ActionSpec, FieldSpec } from '../api/action-types';
import { BIN, ORDER, ORDER_LINE, PRODUCT, SUPPLIER } from './sources';

const order = (name: string): FieldSpec => ({
  name,
  label: 'Bon de commande',
  kind: 'remote',
  source: ORDER,
});

export const PURCHASING_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'order-create',
    title: 'Créer un bon de commande',
    permission: 'PURCHASE_WRITE',
    method: 'POST',
    path: '/purchase-orders',
    fields: [
      { name: 'supplierId', label: 'Fournisseur', kind: 'remote', source: SUPPLIER },
      { name: 'productId', label: 'Produit', kind: 'remote', source: PRODUCT },
      { name: 'quantity', label: 'Quantité', kind: 'decimal' },
      { name: 'unitCost', label: 'Coût unitaire', kind: 'decimal' },
    ],
    body: {
      supplierId: 'supplierId',
      lines: { array: { productId: 'productId', quantity: 'quantity', unitCost: 'unitCost' } },
    },
    success: 'Bon de commande créé',
  },
  {
    id: 'order-place',
    title: 'Passer la commande',
    permission: 'PURCHASE_WRITE',
    method: 'POST',
    path: '/purchase-orders/:id/order',
    fields: [order('id')],
    body: {},
    success: 'Commande passée',
  },
  {
    id: 'order-cancel',
    title: 'Annuler un bon de commande',
    permission: 'PURCHASE_WRITE',
    method: 'POST',
    path: '/purchase-orders/:id/cancel',
    fields: [order('id')],
    body: {},
    success: 'Bon de commande annulé',
  },
  {
    id: 'order-receive',
    title: 'Réceptionner une ligne',
    permission: 'PURCHASE_RECEIVE',
    method: 'POST',
    path: '/purchase-orders/:orderId/receive',
    fields: [
      order('orderId'),
      { name: 'lineId', label: 'Ligne', kind: 'remote', source: ORDER_LINE },
      { name: 'locationId', label: 'Emplacement', kind: 'remote', source: BIN },
      { name: 'quantity', label: 'Quantité reçue', kind: 'decimal' },
    ],
    body: {
      lines: { array: { lineId: 'lineId', locationId: 'locationId', quantity: 'quantity' } },
    },
    success: 'Réception enregistrée',
  },
];

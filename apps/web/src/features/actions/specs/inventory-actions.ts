import type { ActionSpec, FieldSpec } from '../api/action-types';
import { BIN, INVENTORY, PRODUCT, WAREHOUSE } from './sources';

const session: FieldSpec = { name: 'id', label: 'Inventaire', kind: 'remote', source: INVENTORY };

export const INVENTORY_ACTIONS: readonly ActionSpec[] = [
  {
    id: 'inventory-create',
    title: 'Créer un inventaire',
    permission: 'INVENTORY_CREATE',
    method: 'POST',
    path: '/inventories',
    fields: [{ name: 'warehouseId', label: 'Entrepôt', kind: 'remote', source: WAREHOUSE }],
    body: { warehouseId: 'warehouseId' },
    success: 'Inventaire créé',
  },
  {
    id: 'inventory-start',
    title: 'Démarrer le comptage',
    permission: 'INVENTORY_CREATE',
    method: 'POST',
    path: '/inventories/:id/start',
    fields: [session],
    body: {},
    success: 'Comptage démarré',
  },
  {
    id: 'inventory-count',
    title: 'Saisir un comptage',
    permission: 'INVENTORY_COUNT',
    method: 'PUT',
    path: '/inventories/:id/counts',
    fields: [
      session,
      { name: 'productId', label: 'Produit', kind: 'remote', source: PRODUCT },
      { name: 'locationId', label: 'Emplacement', kind: 'remote', source: BIN },
      { name: 'quantity', label: 'Quantité comptée', kind: 'decimal' },
    ],
    body: {
      counts: { array: { productId: 'productId', locationId: 'locationId', quantity: 'quantity' } },
    },
    success: 'Comptage enregistré',
  },
  {
    id: 'inventory-validate',
    title: 'Valider l’inventaire',
    permission: 'INVENTORY_VALIDATE',
    method: 'POST',
    path: '/inventories/:id/validate',
    fields: [session],
    body: {},
    success: 'Inventaire validé',
  },
];

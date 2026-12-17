import type {
  Inventory,
  InventoryLine,
  InventoryLineListQuery,
  InventoryListQuery,
} from '@stock/shared';
import type { Page } from '../shared/entity-store.js';

export interface NewInventory {
  readonly number: string;
  readonly warehouseId: string;
  readonly locationId: string | null;
  readonly createdById: string;
}

export interface InventoryStore {
  create(data: NewInventory): Promise<Inventory>;
  findById(id: string): Promise<Inventory | null>;
  lock(id: string): Promise<void>;
  list(query: InventoryListQuery): Promise<Page<Inventory>>;
  markCounting(id: string, at: Date): Promise<Inventory>;
  markValidated(id: string, userId: string, at: Date): Promise<Inventory>;
}

export interface InventoryLineStore {
  freeze(inventory: Inventory): Promise<number>;
  find(inventoryId: string, productId: string, locationId: string): Promise<InventoryLine | null>;
  upsertCount(
    inventoryId: string,
    productId: string,
    locationId: string,
    quantity: string,
  ): Promise<void>;
  listCounted(inventoryId: string): Promise<readonly InventoryLine[]>;
  saveVariance(lineId: string, variance: string): Promise<void>;
  list(inventoryId: string, query: InventoryLineListQuery): Promise<Page<InventoryLine>>;
}

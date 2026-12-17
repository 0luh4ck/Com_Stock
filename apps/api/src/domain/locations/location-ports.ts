import type {
  CreateLocation,
  CreateWarehouse,
  Location,
  LocationListQuery,
  UpdateLocation,
  UpdateWarehouse,
  Warehouse,
  WarehouseListQuery,
} from '@stock/shared';
import type { EntityStore } from '../shared/entity-store.js';

export interface WarehouseStore extends EntityStore<
  Warehouse,
  CreateWarehouse,
  UpdateWarehouse,
  WarehouseListQuery
> {
  hasActiveLocations(id: string): Promise<boolean>;
}

export interface LocationStore extends EntityStore<
  Location,
  CreateLocation,
  UpdateLocation,
  LocationListQuery
> {
  hasActiveChildren(id: string): Promise<boolean>;
  hasStock(id: string): Promise<boolean>;
}

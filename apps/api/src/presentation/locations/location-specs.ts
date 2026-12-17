import {
  createLocationSchema,
  createWarehouseSchema,
  locationListQuerySchema,
  locationSchema,
  updateLocationSchema,
  updateWarehouseSchema,
  warehouseListQuerySchema,
  warehouseSchema,
  type CreateLocation,
  type CreateWarehouse,
  type Location,
  type LocationListQuery,
  type UpdateLocation,
  type UpdateWarehouse,
  type Warehouse,
  type WarehouseListQuery,
} from '@stock/shared';
import type { RouteServices } from '../route-services.js';
import type { CrudSpec } from '../shared/crud/crud-spec.js';

export function warehouseSpec(
  services: RouteServices,
): CrudSpec<Warehouse, CreateWarehouse, UpdateWarehouse, WarehouseListQuery> {
  return {
    path: '/warehouses',
    tag: 'warehouses',
    authenticate: services.authenticate,
    readPermission: 'CATALOG_READ',
    writePermission: 'LOCATION_WRITE',
    schemas: {
      entity: warehouseSchema,
      create: createWarehouseSchema,
      update: updateWarehouseSchema,
      listQuery: warehouseListQuerySchema,
    },
    useCases: services.warehouses,
  };
}

export function locationSpec(
  services: RouteServices,
): CrudSpec<Location, CreateLocation, UpdateLocation, LocationListQuery> {
  return {
    path: '/locations',
    tag: 'locations',
    authenticate: services.authenticate,
    readPermission: 'CATALOG_READ',
    writePermission: 'LOCATION_WRITE',
    schemas: {
      entity: locationSchema,
      create: createLocationSchema,
      update: updateLocationSchema,
      listQuery: locationListQuerySchema,
    },
    useCases: services.locations,
  };
}

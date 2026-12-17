import {
  createPartySchema,
  createProductSchema,
  createUnitSchema,
  partyListQuerySchema,
  partySchema,
  productDetailSchema,
  productListQuerySchema,
  productSchema,
  unitListQuerySchema,
  unitSchema,
  updatePartySchema,
  updateProductSchema,
  updateUnitSchema,
  type CreateParty,
  type CreateProduct,
  type CreateUnit,
  type Party,
  type PartyListQuery,
  type Product,
  type ProductListQuery,
  type Unit,
  type UnitListQuery,
  type UpdateParty,
  type UpdateProduct,
  type UpdateUnit,
} from '@stock/shared';
import type { RouteServices } from '../route-services.js';
import type { CrudSpec } from '../shared/crud/crud-spec.js';

export function unitSpec(
  services: RouteServices,
): CrudSpec<Unit, CreateUnit, UpdateUnit, UnitListQuery> {
  return {
    path: '/units',
    tag: 'units',
    authenticate: services.authenticate,
    readPermission: 'CATALOG_READ',
    writePermission: 'CATALOG_WRITE',
    schemas: {
      entity: unitSchema,
      create: createUnitSchema,
      update: updateUnitSchema,
      listQuery: unitListQuerySchema,
    },
    useCases: services.units,
  };
}

export function productSpec(
  services: RouteServices,
): CrudSpec<Product, CreateProduct, UpdateProduct, ProductListQuery> {
  return {
    path: '/products',
    tag: 'products',
    authenticate: services.authenticate,
    readPermission: 'CATALOG_READ',
    writePermission: 'CATALOG_WRITE',
    schemas: {
      entity: productSchema,
      detail: productDetailSchema,
      create: createProductSchema,
      update: updateProductSchema,
      listQuery: productListQuerySchema,
    },
    useCases: { ...services.products, get: services.getProductDetail },
  };
}

export function partySpec(
  services: RouteServices,
): CrudSpec<Party, CreateParty, UpdateParty, PartyListQuery> {
  return {
    path: '/parties',
    tag: 'parties',
    authenticate: services.authenticate,
    readPermission: 'CATALOG_READ',
    writePermission: 'CATALOG_WRITE',
    schemas: {
      entity: partySchema,
      create: createPartySchema,
      update: updatePartySchema,
      listQuery: partyListQuerySchema,
    },
    useCases: services.parties,
  };
}

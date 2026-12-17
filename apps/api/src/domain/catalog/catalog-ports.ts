import type {
  CreateParty,
  CreateProduct,
  CreateUnit,
  Party,
  PartyListQuery,
  Product,
  ProductDetail,
  ProductListQuery,
  Unit,
  UnitListQuery,
  UpdateParty,
  UpdateProduct,
  UpdateUnit,
} from '@stock/shared';
import type { EntityStore } from '../shared/entity-store.js';

export interface UnitStore extends EntityStore<Unit, CreateUnit, UpdateUnit, UnitListQuery> {
  findManyByIds(ids: readonly string[]): Promise<readonly Unit[]>;
  isInUse(id: string): Promise<boolean>;
}

export interface ProductUnitInput {
  readonly unitId: string;
  readonly factor: string;
}

export interface ComponentInput {
  readonly componentId: string;
  readonly quantity: string;
}

export interface ProductStore extends EntityStore<
  Product,
  CreateProduct,
  UpdateProduct,
  ProductListQuery
> {
  findDetail(id: string): Promise<ProductDetail | null>;
  findManyByIds(ids: readonly string[]): Promise<readonly Product[]>;
  replaceUnits(productId: string, units: readonly ProductUnitInput[]): Promise<void>;
  replaceComponents(kitId: string, components: readonly ComponentInput[]): Promise<void>;
  componentIdsOf(kitIds: readonly string[]): Promise<ReadonlyMap<string, readonly string[]>>;
  hasStock(id: string): Promise<boolean>;
  isComponentOfActiveKit(id: string): Promise<boolean>;
}

export type PartyStore = EntityStore<Party, CreateParty, UpdateParty, PartyListQuery>;

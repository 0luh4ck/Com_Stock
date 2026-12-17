import type {
  Movement,
  MovementListQuery,
  MovementType,
  Period,
  PeriodListQuery,
  StockLevel,
  StockLevelListQuery,
} from '@stock/shared';
import type { PeriodKey } from '../periods/period-keys.js';
import type { Decimal } from '../shared/decimal.js';
import type { Page } from '../shared/entity-store.js';
import type { CostLayerState, ValuationState } from '../valuation/valuation-types.js';

export interface LevelKey {
  readonly productId: string;
  readonly locationId: string;
}

export interface NewMovement extends LevelKey {
  readonly type: MovementType;
  readonly quantity: string;
  readonly unitCost: string | null;
  readonly currencyCode: string;
  readonly exchangeRate: string;
  readonly value: string;
  readonly occurredAt: Date;
  readonly groupReference: string;
  readonly reference: string | null;
  readonly note: string | null;
  readonly partyId: string | null;
  readonly inventorySessionId: string | null;
  readonly purchaseOrderLineId: string | null;
  readonly createdById: string;
}

export interface NewCostLayer {
  readonly productId: string;
  readonly movementId: string;
  readonly quantity: string;
  readonly unitCost: string;
  readonly receivedAt: Date;
}

export interface StockLevelStore {
  lock(keys: readonly LevelKey[]): Promise<void>;
  quantityOf(key: LevelKey): Promise<Decimal>;
  setQuantity(key: LevelKey, quantity: Decimal): Promise<void>;
  list(query: StockLevelListQuery): Promise<Page<StockLevel>>;
}

export interface MovementStore {
  create(movement: NewMovement): Promise<Movement>;
  list(query: MovementListQuery): Promise<Page<Movement>>;
  earliestOccurredAt(): Promise<Date | null>;
}

export interface PeriodStore {
  isClosed(year: number, month: number): Promise<boolean>;
  lockShared(): Promise<void>;
  lockExclusive(): Promise<void>;
  last(): Promise<PeriodKey | null>;
  close(key: PeriodKey, userId: string, at: Date): Promise<Period>;
  list(query: PeriodListQuery): Promise<Page<Period>>;
}

export interface ValuationStore {
  lock(productIds: readonly string[]): Promise<void>;
  find(productId: string): Promise<ValuationState>;
  save(productId: string, state: ValuationState): Promise<void>;
  addLayer(layer: NewCostLayer): Promise<void>;
  openLayers(productId: string): Promise<readonly CostLayerState[]>;
  setLayerRemaining(layerId: string, remaining: Decimal): Promise<void>;
}

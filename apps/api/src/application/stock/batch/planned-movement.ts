import type { MovementType } from '@stock/shared';
import type { Decimal } from '../../../domain/shared/decimal.js';

export interface PlannedMovement {
  readonly type: MovementType;
  readonly productId: string;
  readonly locationId: string;
  readonly quantity: Decimal;
  readonly unitCost: Decimal | null;
  readonly currencyCode: string | null;
  readonly partyId: string | null;
  readonly reference: string | null;
  readonly note: string | null;
  readonly inventorySessionId?: string | undefined;
  readonly purchaseOrderLineId?: string | undefined;
}

export interface MovementBatch {
  readonly groupReference: string;
  readonly occurredAt: Date;
  readonly movements: readonly PlannedMovement[];
}

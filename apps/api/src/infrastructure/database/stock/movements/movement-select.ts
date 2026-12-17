import type { Movement } from '@stock/shared';
import type { Prisma } from '../../../generated/prisma/client.js';

export const MOVEMENT_SELECT = {
  id: true,
  type: true,
  productId: true,
  locationId: true,
  quantity: true,
  unitCost: true,
  currencyCode: true,
  exchangeRate: true,
  value: true,
  occurredAt: true,
  groupReference: true,
  reference: true,
  note: true,
  partyId: true,
  createdById: true,
} satisfies Prisma.StockMovementSelect;

type MovementRow = Prisma.StockMovementGetPayload<{ select: typeof MOVEMENT_SELECT }>;

export function toMovement(row: MovementRow): Movement {
  return {
    ...row,
    quantity: row.quantity.toString(),
    unitCost: row.unitCost?.toString() ?? null,
    exchangeRate: row.exchangeRate.toString(),
    value: row.value.toString(),
    occurredAt: row.occurredAt.toISOString(),
  };
}

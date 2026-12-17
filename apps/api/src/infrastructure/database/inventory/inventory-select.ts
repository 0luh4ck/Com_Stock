import type { Inventory, InventoryLine } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';

export const INVENTORY_SELECT = {
  id: true,
  number: true,
  warehouseId: true,
  locationId: true,
  status: true,
  createdById: true,
  validatedById: true,
  startedAt: true,
  validatedAt: true,
  createdAt: true,
} satisfies Prisma.InventorySessionSelect;

export const LINE_SELECT = {
  id: true,
  productId: true,
  locationId: true,
  theoreticalQuantity: true,
  countedQuantity: true,
  varianceQuantity: true,
} satisfies Prisma.InventoryLineSelect;

type InventoryRow = Prisma.InventorySessionGetPayload<{ select: typeof INVENTORY_SELECT }>;
type LineRow = Prisma.InventoryLineGetPayload<{ select: typeof LINE_SELECT }>;

export function toInventory(row: InventoryRow): Inventory {
  return {
    ...row,
    startedAt: row.startedAt?.toISOString() ?? null,
    validatedAt: row.validatedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toInventoryLine(row: LineRow): InventoryLine {
  return {
    ...row,
    theoreticalQuantity: row.theoreticalQuantity.toString(),
    countedQuantity: row.countedQuantity?.toString() ?? null,
    varianceQuantity: row.varianceQuantity?.toString() ?? null,
  };
}

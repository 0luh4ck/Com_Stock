import type { PurchaseOrder } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';

export const ORDER_SELECT = {
  id: true,
  number: true,
  supplierId: true,
  currencyCode: true,
  status: true,
  orderedAt: true,
  expectedAt: true,
  createdById: true,
  createdAt: true,
  lines: {
    select: {
      id: true,
      productId: true,
      quantityOrdered: true,
      quantityReceived: true,
      unitCost: true,
    },
    orderBy: { id: 'asc' },
  },
} satisfies Prisma.PurchaseOrderSelect;

type OrderRow = Prisma.PurchaseOrderGetPayload<{ select: typeof ORDER_SELECT }>;

export function toPurchaseOrder(row: OrderRow): PurchaseOrder {
  return {
    ...row,
    orderedAt: row.orderedAt?.toISOString() ?? null,
    expectedAt: row.expectedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    lines: row.lines.map((line) => ({
      id: line.id,
      productId: line.productId,
      quantityOrdered: line.quantityOrdered.toString(),
      quantityReceived: line.quantityReceived.toString(),
      unitCost: line.unitCost.toString(),
    })),
  };
}

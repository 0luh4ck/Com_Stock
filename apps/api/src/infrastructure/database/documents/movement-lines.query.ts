import type { MovementLine } from '../../../domain/documents/document-model.js';
import type { DatabaseClient } from '../database-client.js';

type Row = {
  quantity: { toString(): string };
  unitCost: { toString(): string } | null;
  value: { toString(): string };
  product: { sku: string; name: string };
  location: { code: string };
  party: { name: string } | null;
};

function toMovementLine(row: Row): MovementLine {
  return {
    sku: row.product.sku,
    name: row.product.name,
    locationCode: row.location.code,
    quantity: row.quantity.toString(),
    unitCost: row.unitCost?.toString() ?? null,
    value: row.value.toString(),
    partyName: row.party?.name ?? null,
  };
}

export async function readMovementLines(
  db: DatabaseClient,
  groupReference: string,
  type: 'IN' | 'OUT',
): Promise<readonly MovementLine[]> {
  const rows = await db.stockMovement.findMany({
    where: { groupReference, type },
    orderBy: [{ occurredAt: 'asc' }, { id: 'asc' }],
    select: {
      quantity: true,
      unitCost: true,
      value: true,
      product: { select: { sku: true, name: true } },
      location: { select: { code: true } },
      party: { select: { name: true } },
    },
  });
  return rows.map(toMovementLine);
}

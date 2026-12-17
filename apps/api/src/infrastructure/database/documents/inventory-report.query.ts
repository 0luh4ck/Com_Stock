import type {
  InventoryReport,
  InventoryReportLine,
} from '../../../domain/documents/document-model.js';
import type { DatabaseClient } from '../database-client.js';

type LineRow = {
  theoreticalQuantity: { toString(): string };
  countedQuantity: { toString(): string } | null;
  varianceQuantity: { toString(): string } | null;
  product: { sku: string; name: string };
  location: { code: string };
};

const LINE_SELECT = {
  theoreticalQuantity: true,
  countedQuantity: true,
  varianceQuantity: true,
  product: { select: { sku: true, name: true } },
  location: { select: { code: true } },
} as const;

function toReportLine(line: LineRow): InventoryReportLine {
  return {
    sku: line.product.sku,
    name: line.product.name,
    locationCode: line.location.code,
    theoretical: line.theoreticalQuantity.toString(),
    counted: line.countedQuantity?.toString() ?? null,
    variance: line.varianceQuantity?.toString() ?? null,
  };
}

export async function readInventoryReport(
  db: DatabaseClient,
  id: string,
): Promise<InventoryReport | null> {
  const session = await db.inventorySession.findUnique({
    where: { id },
    select: { number: true, status: true, warehouse: { select: { code: true } } },
  });
  if (!session) return null;
  const rows = await db.inventoryLine.findMany({
    where: { sessionId: id },
    orderBy: [{ productId: 'asc' }, { locationId: 'asc' }],
    select: LINE_SELECT,
  });
  const { number, status } = session;
  return { number, status, warehouseCode: session.warehouse.code, lines: rows.map(toReportLine) };
}

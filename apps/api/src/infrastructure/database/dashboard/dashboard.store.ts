import type { DashboardStore } from '../../../domain/dashboard/dashboard-ports.js';
import type { DatabaseClient } from '../database-client.js';

async function countOutOfStock(db: DatabaseClient): Promise<number> {
  const rows = await db.$queryRaw<{ count: bigint }[]>`
    SELECT count(*) AS count FROM products p
    WHERE p.deleted_at IS NULL AND NOT p.is_kit
      AND COALESCE((SELECT sum(s.quantity) FROM stock_levels s WHERE s.product_id = p.id), 0) = 0`;
  return Number(rows[0]?.count ?? 0);
}

export function createDashboardStore(db: DatabaseClient): DashboardStore {
  return {
    figures: async () => {
      const value = await db.productValuation.aggregate({ _sum: { totalValue: true } });
      return {
        stockValue: value._sum.totalValue?.toString() ?? '0',
        openAlertCount: await db.stockAlert.count({ where: { status: 'OPEN' } }),
        outOfStockCount: await countOutOfStock(db),
      };
    },
  };
}

import type { DatabaseClient } from '../database-client.js';

function groupByKit(
  rows: readonly { kitId: string; componentId: string }[],
): Map<string, string[]> {
  const grouped = new Map<string, string[]>();
  for (const row of rows)
    grouped.set(row.kitId, [...(grouped.get(row.kitId) ?? []), row.componentId]);
  return grouped;
}

export function createProductRelations(db: DatabaseClient) {
  return {
    componentIdsOf: async (kitIds: readonly string[]) =>
      groupByKit(
        await db.bomComponent.findMany({
          where: { kitId: { in: [...kitIds] } },
          select: { kitId: true, componentId: true },
        }),
      ),
    hasStock: async (id: string) =>
      (await db.stockLevel.count({ where: { productId: id, quantity: { gt: 0 } } })) > 0,
    isComponentOfActiveKit: async (id: string) =>
      (await db.bomComponent.count({ where: { componentId: id, kit: { deletedAt: null } } })) > 0,
  };
}

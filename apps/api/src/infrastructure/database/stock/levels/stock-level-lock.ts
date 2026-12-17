import type { LevelKey } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';

function sortedKeys(keys: readonly LevelKey[]): readonly LevelKey[] {
  const unique = new Map(keys.map((key) => [`${key.productId}|${key.locationId}`, key]));
  return [...unique.values()].sort(
    (a, b) => a.productId.localeCompare(b.productId) || a.locationId.localeCompare(b.locationId),
  );
}

async function lockLevel(db: DatabaseClient, key: LevelKey): Promise<void> {
  await db.$executeRaw`
    INSERT INTO stock_levels (id, product_id, location_id, quantity, updated_at)
    VALUES (gen_random_uuid(), ${key.productId}::uuid, ${key.locationId}::uuid, 0, now())
    ON CONFLICT (product_id, location_id) DO NOTHING`;
  await db.$queryRaw`
    SELECT id FROM stock_levels
    WHERE product_id = ${key.productId}::uuid AND location_id = ${key.locationId}::uuid
    FOR UPDATE`;
}

export async function lockLevels(db: DatabaseClient, keys: readonly LevelKey[]): Promise<void> {
  for (const key of sortedKeys(keys)) await lockLevel(db, key);
}

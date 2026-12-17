import type { DatabaseClient } from '../../database-client.js';

async function lockValuation(db: DatabaseClient, productId: string): Promise<void> {
  await db.$executeRaw`
    INSERT INTO product_valuations (product_id, total_quantity, total_value, updated_at)
    VALUES (${productId}::uuid, 0, 0, now())
    ON CONFLICT (product_id) DO NOTHING`;
  await db.$queryRaw`
    SELECT product_id FROM product_valuations WHERE product_id = ${productId}::uuid FOR UPDATE`;
}

export async function lockValuations(
  db: DatabaseClient,
  productIds: readonly string[],
): Promise<void> {
  for (const productId of [...new Set(productIds)].sort()) await lockValuation(db, productId);
}

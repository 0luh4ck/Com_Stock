import type { DatabaseClient } from '../database-client.js';

const CHUNK_SIZE = 5000;

export function chunksOf<Item>(items: readonly Item[]): Item[][] {
  const chunks: Item[][] = [];
  for (let start = 0; start < items.length; start += CHUNK_SIZE) {
    chunks.push(items.slice(start, start + CHUNK_SIZE));
  }
  return chunks;
}

async function findExisting(db: DatabaseClient, skus: readonly string[]): Promise<string[]> {
  const lowered = skus.map((sku) => sku.toLowerCase());
  const rows = await db.$queryRaw<{ sku: string }[]>`
    SELECT sku FROM products WHERE lower(sku) = ANY(${lowered}::text[])`;
  return rows.map((row) => row.sku);
}

export async function findExistingSkus(
  db: DatabaseClient,
  skus: readonly string[],
): Promise<string[]> {
  const found = await Promise.all(chunksOf(skus).map((chunk) => findExisting(db, chunk)));
  return found.flat();
}

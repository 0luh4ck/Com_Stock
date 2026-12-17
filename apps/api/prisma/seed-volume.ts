import { createPrismaClient } from '../src/infrastructure/database/prisma-client.js';

const PRODUCT_COUNT = 50_000;
const MOVEMENT_COUNT = 200_000;

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`);
  return value;
}

async function main(): Promise<void> {
  const prisma = createPrismaClient(requiredEnv('DATABASE_URL'));
  try {
    const unit = await prisma.unit.findFirstOrThrow({ orderBy: { code: 'asc' } });
    const bin = await prisma.location.findFirstOrThrow({ where: { type: 'BIN' } });
    const admin = await prisma.user.findFirstOrThrow({ where: { role: 'ADMIN' } });
    const products = await prisma.$executeRaw`
      INSERT INTO products (id, sku, name, base_unit_id, min_stock, vat_rate, updated_at)
      SELECT gen_random_uuid(), 'VOL-' || lpad(n::text, 6, '0'), 'Article de volumétrie ' || n,
             ${unit.id}::uuid, 5, 0.18, now()
      FROM generate_series(1, ${PRODUCT_COUNT}) AS n
      WHERE NOT EXISTS (SELECT 1 FROM products WHERE lower(sku) = lower('VOL-' || lpad(n::text, 6, '0')))`;
    const movements = await prisma.$executeRaw`
      INSERT INTO stock_movements (id, type, product_id, location_id, quantity, unit_cost,
        currency_code, exchange_rate, value, occurred_at, reference, created_by_id)
      SELECT gen_random_uuid(), 'IN', p.id, ${bin.id}::uuid, 1 + (g % 20), 100, 'XOF', 1,
             (1 + (g % 20)) * 100, now() - (g % 365) * interval '1 day', 'VOLUME-' || g, ${admin.id}::uuid
      FROM generate_series(1, ${MOVEMENT_COUNT}) AS g
      JOIN (SELECT id, row_number() OVER (ORDER BY sku) AS rn FROM products WHERE sku LIKE 'VOL-%') p
        ON p.rn = 1 + (g % ${PRODUCT_COUNT})
      WHERE NOT EXISTS (SELECT 1 FROM stock_movements WHERE reference LIKE 'VOLUME-%' LIMIT 1)`;
    await prisma.$executeRaw`
      INSERT INTO stock_levels (id, product_id, location_id, quantity, updated_at)
      SELECT gen_random_uuid(), product_id, location_id, sum(quantity), now()
      FROM stock_movements WHERE reference LIKE 'VOLUME-%' GROUP BY product_id, location_id
      ON CONFLICT (product_id, location_id) DO NOTHING`;
    process.stdout.write(`${products} produits et ${movements} mouvements insérés\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});

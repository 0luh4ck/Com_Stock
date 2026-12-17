import type { CreateProduct } from '@stock/shared';
import { ConflictError } from '../../../domain/shared/errors.js';
import { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';

const UNIQUE_VIOLATION = '23505';

function isRawUniqueViolation(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
  return error.code === 'P2002' || JSON.stringify(error.meta ?? {}).includes(UNIQUE_VIOLATION);
}

function columnsOf(products: readonly CreateProduct[]) {
  return {
    skus: products.map((product) => product.sku),
    names: products.map((product) => product.name),
    barcodes: products.map((product) => product.barcode),
    unitIds: products.map((product) => product.baseUnitId),
    minStocks: products.map((product) => product.minStock),
    vatRates: products.map((product) => product.vatRate),
  };
}

export async function insertChunk(
  db: DatabaseClient,
  products: readonly CreateProduct[],
): Promise<void> {
  const { skus, names, barcodes, unitIds, minStocks, vatRates } = columnsOf(products);
  try {
    await db.$executeRaw`
      INSERT INTO products (id, sku, name, barcode, base_unit_id, min_stock, vat_rate, updated_at)
      SELECT gen_random_uuid(), sku, name, barcode, unit_id, min_stock, vat_rate, now()
      FROM unnest(${skus}::text[], ${names}::text[], ${barcodes}::text[], ${unitIds}::uuid[],
        ${minStocks}::numeric[], ${vatRates}::numeric[])
        AS rows(sku, name, barcode, unit_id, min_stock, vat_rate)`;
  } catch (error: unknown) {
    if (isRawUniqueViolation(error)) throw new ConflictError('SKU ou code-barres déjà utilisé');
    throw error;
  }
}

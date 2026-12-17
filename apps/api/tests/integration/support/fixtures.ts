import type { PrismaClient } from '../../../src/infrastructure/database/prisma-client.js';

export interface StockFixture {
  readonly userId: string;
  readonly productId: string;
  readonly locationId: string;
}

export async function createStockFixture(prisma: PrismaClient): Promise<StockFixture> {
  const user = await prisma.user.create({
    data: { email: 'fixture@stock.test', passwordHash: 'x', displayName: 'Fixture', role: 'ADMIN' },
  });
  await prisma.currency.create({ data: { code: 'XOF', name: 'Franc CFA', decimals: 0 } });
  const unit = await prisma.unit.create({ data: { code: 'PCE', name: 'Pièce' } });
  const product = await prisma.product.create({
    data: { sku: 'SKU-001', name: 'Produit de test', baseUnitId: unit.id },
  });
  const warehouse = await prisma.warehouse.create({ data: { code: 'WH', name: 'Entrepôt' } });
  const location = await prisma.location.create({
    data: { warehouseId: warehouse.id, type: 'BIN', code: 'B01', name: 'Bac 01' },
  });
  return { userId: user.id, productId: product.id, locationId: location.id };
}

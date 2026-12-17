import { afterAll, beforeEach, expect, it } from 'vitest';
import { createStockFixture, type StockFixture } from '../support/fixtures.js';
import { createTestPrisma, resetDatabase } from '../support/test-database.js';

const prisma = createTestPrisma();
let fixture: StockFixture;

beforeEach(async () => {
  await resetDatabase(prisma);
  fixture = await createStockFixture(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});

it('refuse un stock negatif a la creation', async () => {
  const creation = prisma.stockLevel.create({
    data: { productId: fixture.productId, locationId: fixture.locationId, quantity: '-1' },
  });
  await expect(creation).rejects.toThrow(/stock_levels_quantity_non_negative/);
});

it('refuse un stock negatif a la mise a jour', async () => {
  const where = {
    productId_locationId: { productId: fixture.productId, locationId: fixture.locationId },
  };
  await prisma.stockLevel.create({ data: { ...where.productId_locationId, quantity: '5' } });
  const update = prisma.stockLevel.update({ where, data: { quantity: '-0.001' } });
  await expect(update).rejects.toThrow(/stock_levels_quantity_non_negative/);
});

it('accepte un stock a zero', async () => {
  const level = await prisma.stockLevel.create({
    data: { productId: fixture.productId, locationId: fixture.locationId, quantity: '0' },
  });
  expect(level.quantity.toString()).toBe('0');
});

it('refuse un SKU duplique sans tenir compte de la casse', async () => {
  const unit = await prisma.unit.findFirstOrThrow();
  const duplicate = prisma.product.create({
    data: { sku: 'sku-001', name: 'Doublon', baseUnitId: unit.id },
  });
  await expect(duplicate).rejects.toThrow(/products_sku_lower_key/);
});

it('refuse la suppression physique d un produit reference', async () => {
  await prisma.stockLevel.create({
    data: { productId: fixture.productId, locationId: fixture.locationId, quantity: '1' },
  });
  const deletion = prisma.product.delete({ where: { id: fixture.productId } });
  await expect(deletion).rejects.toThrow();
});

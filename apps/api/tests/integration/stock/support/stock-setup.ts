import type { TestContext } from '../../support/app-fixture.js';
import { loginAs, type Session } from '../../support/http.js';
import type { PrismaClient } from '../../../../src/infrastructure/database/prisma-client.js';

export interface StockWorld {
  readonly productId: string;
  readonly binA: string;
  readonly binB: string;
  readonly unitId: string;
  readonly session: Session;
}

async function seedReference(prisma: PrismaClient): Promise<string> {
  await prisma.currency.createMany({
    data: [
      { code: 'XOF', name: 'Franc CFA', decimals: 0, isReference: true },
      { code: 'EUR', name: 'Euro', decimals: 2 },
    ],
  });
  await prisma.setting.createMany({
    data: [
      { key: 'valuation.method', value: 'PUMP' },
      { key: 'currency.reference', value: 'XOF' },
    ],
  });
  return (await prisma.unit.create({ data: { code: 'PCE', name: 'Pièce' } })).id;
}

async function createBins(prisma: PrismaClient): Promise<readonly [string, string]> {
  const warehouse = await prisma.warehouse.create({ data: { code: 'WH', name: 'WH' } });
  const warehouseId = warehouse.id;
  const zone = await prisma.location.create({
    data: { warehouseId, type: 'ZONE', code: 'Z', name: 'Z' },
  });
  const parentId = zone.id;
  const aisle = await prisma.location.create({
    data: { warehouseId, parentId, type: 'AISLE', code: 'A', name: 'A' },
  });
  const bin = (code: string) =>
    prisma.location.create({
      data: { warehouseId, parentId: aisle.id, type: 'BIN', code, name: code },
    });
  return [(await bin('B1')).id, (await bin('B2')).id];
}

export async function seedWorld(context: TestContext): Promise<StockWorld> {
  const unitId = await seedReference(context.prisma);
  const product = await context.prisma.product.create({
    data: { sku: 'P-1', name: 'Produit', baseUnitId: unitId },
  });
  const [binA, binB] = await createBins(context.prisma);
  const session = await loginAs(context.app, 'MANAGER');
  return { productId: product.id, binA, binB, unitId, session };
}

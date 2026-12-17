import type { PrismaClient } from '../../src/infrastructure/database/prisma-client.js';

interface DemoProduct {
  readonly sku: string;
  readonly name: string;
  readonly unit: string;
  readonly quantity: string;
  readonly unitCost: string;
}

const DEMO_PRODUCTS: readonly DemoProduct[] = [
  { sku: 'VIS-M6-20', name: 'Vis M6 x 20 mm', unit: 'PCE', quantity: '500', unitCost: '15' },
  { sku: 'ECR-M6', name: 'Écrou M6', unit: 'PCE', quantity: '800', unitCost: '8' },
  { sku: 'RIZ-25KG', name: 'Riz brisé sac 25 kg', unit: 'PCE', quantity: '40', unitCost: '14500' },
  { sku: 'HUILE-5L', name: 'Huile végétale 5 L', unit: 'PCE', quantity: '60', unitCost: '5200' },
];

async function seedWarehouse(prisma: PrismaClient): Promise<string> {
  const warehouse = await prisma.warehouse.upsert({
    where: { code: 'WH-01' },
    update: {},
    create: { code: 'WH-01', name: 'Entrepôt principal' },
  });
  const zone = await prisma.location.upsert({
    where: { warehouseId_code: { warehouseId: warehouse.id, code: 'Z1' } },
    update: {},
    create: { warehouseId: warehouse.id, type: 'ZONE', code: 'Z1', name: 'Zone 1' },
  });
  const aisle = await prisma.location.upsert({
    where: { warehouseId_code: { warehouseId: warehouse.id, code: 'Z1-A1' } },
    update: {},
    create: {
      warehouseId: warehouse.id,
      parentId: zone.id,
      type: 'AISLE',
      code: 'Z1-A1',
      name: 'Allée 1',
    },
  });
  const bin = await prisma.location.upsert({
    where: { warehouseId_code: { warehouseId: warehouse.id, code: 'Z1-A1-B01' } },
    update: {},
    create: {
      warehouseId: warehouse.id,
      parentId: aisle.id,
      type: 'BIN',
      code: 'Z1-A1-B01',
      name: 'Emplacement B01',
    },
  });
  return bin.id;
}

async function seedProduct(
  prisma: PrismaClient,
  product: DemoProduct,
  context: { unitIds: Record<string, string>; binId: string; adminId: string },
): Promise<string> {
  const existing = await prisma.product.findFirst({ where: { sku: product.sku } });
  if (existing) return existing.id;
  const baseUnitId = context.unitIds[product.unit] ?? '';
  const created = await prisma.product.create({
    data: { sku: product.sku, name: product.name, baseUnitId, minStock: '10', vatRate: '0.18' },
  });
  const value = (Number(product.quantity) * Number(product.unitCost)).toString();
  const movement = await prisma.stockMovement.create({
    data: {
      type: 'IN',
      productId: created.id,
      locationId: context.binId,
      quantity: product.quantity,
      unitCost: product.unitCost,
      currencyCode: 'XOF',
      value,
      occurredAt: new Date(),
      reference: 'SEED',
      createdById: context.adminId,
    },
  });
  await prisma.stockLevel.create({
    data: { productId: created.id, locationId: context.binId, quantity: product.quantity },
  });
  await prisma.productValuation.create({
    data: { productId: created.id, totalQuantity: product.quantity, totalValue: value },
  });
  await prisma.costLayer.create({
    data: {
      productId: created.id,
      movementId: movement.id,
      initialQuantity: product.quantity,
      remainingQuantity: product.quantity,
      unitCost: product.unitCost,
      receivedAt: new Date(),
    },
  });
  return created.id;
}

export async function seedCatalog(
  prisma: PrismaClient,
  unitIds: Record<string, string>,
  adminId: string,
): Promise<void> {
  const binId = await seedWarehouse(prisma);
  const productIds: string[] = [];
  for (const product of DEMO_PRODUCTS) {
    productIds.push(await seedProduct(prisma, product, { unitIds, binId, adminId }));
  }
  const [screwId, nutId] = productIds;
  if (!screwId || !nutId) return;
  const kit = await prisma.product.findFirst({ where: { sku: 'KIT-FIXATION' } });
  if (kit) return;
  const created = await prisma.product.create({
    data: {
      sku: 'KIT-FIXATION',
      name: 'Kit de fixation M6',
      baseUnitId: unitIds['PCE'] ?? '',
      isKit: true,
    },
  });
  await prisma.bomComponent.createMany({
    data: [
      { kitId: created.id, componentId: screwId, quantity: '4' },
      { kitId: created.id, componentId: nutId, quantity: '4' },
    ],
  });
}

export async function seedParties(prisma: PrismaClient): Promise<void> {
  const parties = [
    { type: 'SUPPLIER', code: 'FOUR-001', name: 'Fournisseur Démo', currencyCode: 'EUR' },
    { type: 'CUSTOMER', code: 'CLI-001', name: 'Client Démo', currencyCode: 'XOF' },
  ] as const;
  for (const party of parties) {
    await prisma.party.upsert({ where: { code: party.code }, update: {}, create: party });
  }
}

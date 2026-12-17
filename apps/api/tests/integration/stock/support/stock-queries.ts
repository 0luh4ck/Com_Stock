import type { TestContext } from '../../support/app-fixture.js';

export async function levelOf(
  context: TestContext,
  productId: string,
  locationId: string,
): Promise<string> {
  const where = { productId_locationId: { productId, locationId } };
  const level = await context.prisma.stockLevel.findUnique({ where });
  return level?.quantity.toString() ?? '0';
}

export async function valuationOf(context: TestContext, productId: string) {
  const row = await context.prisma.productValuation.findUnique({ where: { productId } });
  return {
    quantity: row?.totalQuantity.toString() ?? '0',
    value: row?.totalValue.toString() ?? '0',
  };
}

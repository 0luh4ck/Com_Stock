import { z } from 'zod';
import { issue, receive } from '../../stock/support/stock-actions.js';
import type { StockWorld } from '../../stock/support/stock-setup.js';
import type { TestContext } from '../../support/app-fixture.js';

const resultSchema = z.object({ groupReference: z.string() });

export async function receiptGroup(context: TestContext, world: StockWorld): Promise<string> {
  const result = await receive(context, world, '10', '100');
  return resultSchema.parse(result.json).groupReference;
}

export async function issueGroup(context: TestContext, world: StockWorld): Promise<string> {
  const result = await issue(context, world, '4');
  return resultSchema.parse(result.json).groupReference;
}

export async function renameProduct(
  context: TestContext,
  world: StockWorld,
  name: string,
): Promise<void> {
  await context.prisma.product.update({ where: { id: world.productId }, data: { name } });
}

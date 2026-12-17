import { z } from 'zod';
import { callApi } from '../../catalog/catalog-client.js';
import type { TestContext } from '../../support/app-fixture.js';
import type { StockWorld } from '../../stock/support/stock-setup.js';

const listSchema = z.object({
  items: z.array(
    z.object({ status: z.string(), quantityAtOpen: z.string(), threshold: z.string() }),
  ),
  total: z.number(),
});

export async function setMinimum(context: TestContext, world: StockWorld, minimum: string) {
  await context.prisma.product.update({
    where: { id: world.productId },
    data: { minStock: minimum },
  });
}

export async function listAlerts(context: TestContext, world: StockWorld, query = '') {
  const result = await callApi(context, world.session, 'GET', `/alerts${query}`);
  return listSchema.parse(result.json);
}

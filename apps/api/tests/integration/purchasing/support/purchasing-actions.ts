import { z } from 'zod';
import { callApi, type ApiResult } from '../../catalog/catalog-client.js';
import type { TestContext } from '../../support/app-fixture.js';
import type { Session } from '../../support/http.js';
import type { StockWorld } from '../../stock/support/stock-setup.js';

const orderSchema = z.object({
  id: z.uuid(),
  status: z.string(),
  lines: z.array(z.object({ id: z.uuid(), quantityReceived: z.string() })),
});

export async function seedSupplier(context: TestContext): Promise<string> {
  const code = 'SUP-1';
  return (await context.prisma.party.create({ data: { code, name: code, type: 'SUPPLIER' } })).id;
}

export async function createOrder(
  context: TestContext,
  world: StockWorld,
  supplierId: string,
  quantity = '10',
): Promise<z.infer<typeof orderSchema>> {
  const lines = [{ productId: world.productId, quantity, unitCost: '100' }];
  const result = await callApi(context, world.session, 'POST', '/purchase-orders', {
    supplierId,
    lines,
  });
  return orderSchema.parse(result.json);
}

export function orderAction(
  context: TestContext,
  session: Session,
  id: string,
  action: 'order' | 'cancel',
): Promise<ApiResult> {
  return callApi(context, session, 'POST', `/purchase-orders/${id}/${action}`);
}

export function receiveLine(
  context: TestContext,
  session: Session,
  order: { id: string; lines: readonly { id: string }[] },
  reception: { locationId: string; quantity: string },
): Promise<ApiResult> {
  const line = { lineId: order.lines[0]?.id, ...reception };
  return callApi(context, session, 'POST', `/purchase-orders/${order.id}/receive`, {
    lines: [line],
  });
}

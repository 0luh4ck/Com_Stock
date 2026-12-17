import { z } from 'zod';
import { callApi, type ApiResult } from '../../catalog/catalog-client.js';
import type { TestContext } from '../../support/app-fixture.js';
import type { Session } from '../../support/http.js';
import type { StockWorld } from '../../stock/support/stock-setup.js';

const idSchema = z.object({ id: z.uuid() });

export async function createInventory(
  context: TestContext,
  world: StockWorld,
  locationId: string | null = null,
): Promise<string> {
  const warehouse = await context.prisma.warehouse.findFirstOrThrow();
  const result = await callApi(context, world.session, 'POST', '/inventories', {
    warehouseId: warehouse.id,
    locationId,
  });
  return idSchema.parse(result.json).id;
}

export function startInventory(
  context: TestContext,
  session: Session,
  id: string,
): Promise<ApiResult> {
  return callApi(context, session, 'POST', `/inventories/${id}/start`);
}

export function countInventory(
  context: TestContext,
  session: Session,
  id: string,
  counts: readonly { productId: string; locationId: string; quantity: string }[],
): Promise<ApiResult> {
  return callApi(context, session, 'PUT', `/inventories/${id}/counts`, { counts });
}

export function validateInventory(
  context: TestContext,
  session: Session,
  id: string,
): Promise<ApiResult> {
  return callApi(context, session, 'POST', `/inventories/${id}/validate`);
}

import { callApi, type ApiResult } from '../../catalog/catalog-client.js';
import type { TestContext } from '../../support/app-fixture.js';
import type { StockWorld } from './stock-setup.js';

type Extra = Record<string, string>;

export function post(
  context: TestContext,
  world: StockWorld,
  url: string,
  body: object,
): Promise<ApiResult> {
  return callApi(context, world.session, 'POST', `/movements/${url}`, body);
}

export function receive(
  context: TestContext,
  world: StockWorld,
  quantity: string,
  unitCost: string,
  extra: Extra = {},
) {
  const body = { productId: world.productId, locationId: world.binA, quantity, unitCost, ...extra };
  return post(context, world, 'receipts', body);
}

export function issue(
  context: TestContext,
  world: StockWorld,
  quantity: string,
  extra: Extra = {},
) {
  const body = { productId: world.productId, locationId: world.binA, quantity, ...extra };
  return post(context, world, 'issues', body);
}

export function transfer(
  context: TestContext,
  world: StockWorld,
  quantity: string,
  from: string,
  to: string,
) {
  const body = { productId: world.productId, fromLocationId: from, toLocationId: to, quantity };
  return post(context, world, 'transfers', body);
}

import { z } from 'zod';
import type { TestContext } from '../support/app-fixture.js';
import { callApi } from './catalog-client.js';
import type { Session } from '../support/http.js';

const idSchema = z.object({ id: z.uuid() });

export async function createEntity(
  context: TestContext,
  session: Session,
  url: string,
  payload: object,
): Promise<string> {
  const result = await callApi(context, session, 'POST', url, payload);
  return idSchema.parse(result.json).id;
}

export async function createUnit(context: TestContext, session: Session): Promise<string> {
  return createEntity(context, session, '/units', { code: 'pce', name: 'Pièce' });
}

export async function createProduct(
  context: TestContext,
  session: Session,
  sku: string,
  extra: object = {},
): Promise<string> {
  const unitId = await context.prisma.unit
    .findFirst()
    .then((unit) => unit?.id ?? createUnit(context, session));
  return createEntity(context, session, '/products', {
    sku,
    name: `Produit ${sku}`,
    baseUnitId: unitId,
    ...extra,
  });
}

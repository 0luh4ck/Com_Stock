import type { Product, ProductDetail, SetProductUnits } from '@stock/shared';
import { NotFoundError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';

async function assertUnitsUsable(
  context: TransactionContext,
  product: Product,
  units: SetProductUnits['units'],
): Promise<void> {
  const ids = units.map((entry) => entry.unitId);
  if (new Set(ids).size !== ids.length) throw new UnprocessableError('Unité en double');
  if (ids.includes(product.baseUnitId))
    throw new UnprocessableError('L’unité de base a un facteur implicite de 1');
  const found = await context.units.findManyByIds(ids);
  if (found.length !== ids.length) throw new UnprocessableError('Unité introuvable ou archivée');
}

export function createSetProductUnits(deps: EntityDeps) {
  return (productId: string, input: SetProductUnits, actor: Actor): Promise<ProductDetail> =>
    deps.unitOfWork.run(async (context) => {
      const product = await context.products.findById(productId);
      if (!product) throw new NotFoundError('Produit introuvable');
      await assertUnitsUsable(context, product, input.units);
      await context.products.replaceUnits(productId, input.units);
      const change = { entityType: 'Product', entityId: productId, action: 'PRODUCT_UNITS_SET' };
      await recordChange(context, actor, {
        ...change,
        after: { units: input.units.map((unit) => ({ ...unit })) },
      });
      const detail = await context.products.findDetail(productId);
      if (!detail) throw new NotFoundError('Produit introuvable');
      return detail;
    });
}

import type { ProductDetail, SetComponents } from '@stock/shared';
import { findBomViolation, type BomViolation } from '../../domain/catalog/bom-rules.js';
import { NotFoundError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { loadBomGraph } from './load-bom-graph.js';

const VIOLATION_MESSAGES: Readonly<Record<BomViolation, string>> = {
  SELF_REFERENCE: 'Un kit ne peut pas se contenir lui-même',
  DUPLICATE_COMPONENT: 'Composant en double dans la nomenclature',
  CYCLE: 'Cycle détecté dans la nomenclature',
  TOO_DEEP: 'Nomenclature trop profonde (5 niveaux maximum)',
};

async function assertBomValid(
  context: TransactionContext,
  kitId: string,
  components: SetComponents['components'],
): Promise<void> {
  const ids = components.map((component) => component.componentId);
  const found = await context.products.findManyByIds(ids);
  if (new Set(ids).size === ids.length && found.length !== ids.length) {
    throw new UnprocessableError('Composant introuvable ou archivé');
  }
  const graph = await loadBomGraph(context.products, ids);
  const violation = findBomViolation(kitId, ids, graph);
  if (violation !== null) throw new UnprocessableError(VIOLATION_MESSAGES[violation]);
}

export function createSetComponents(deps: EntityDeps) {
  return (kitId: string, input: SetComponents, actor: Actor): Promise<ProductDetail> =>
    deps.unitOfWork.run(async (context) => {
      const kit = await context.products.findById(kitId);
      if (!kit) throw new NotFoundError('Produit introuvable');
      if (!kit.isKit) throw new UnprocessableError('Ce produit n’est pas un kit');
      await assertBomValid(context, kitId, input.components);
      await context.products.replaceComponents(kitId, input.components);
      const change = { entityType: 'Product', entityId: kitId, action: 'PRODUCT_BOM_SET' };
      await recordChange(context, actor, {
        ...change,
        after: { components: input.components.map((item) => ({ ...item })) },
      });
      const detail = await context.products.findDetail(kitId);
      if (!detail) throw new NotFoundError('Produit introuvable');
      return detail;
    });
}

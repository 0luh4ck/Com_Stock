import { createEntityUseCases } from '../shared/crud/entity-use-cases.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { assertBaseUnitUsable, assertProductArchivable } from './product-guards.js';

export function createProductUseCases(deps: EntityDeps) {
  return createEntityUseCases({
    ...deps,
    entityType: 'Product',
    actionPrefix: 'PRODUCT',
    label: 'Produit',
    store: (context) => context.products,
    idOf: (product) => product.id,
    snapshot: (product) => ({ ...product }),
    beforeCreate: assertBaseUnitUsable,
    beforeArchive: assertProductArchivable,
  });
}

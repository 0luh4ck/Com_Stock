import { ConflictError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Unit } from '@stock/shared';
import type { EntityDeps } from '../shared/entity-deps.js';
import { createEntityUseCases } from '../shared/crud/entity-use-cases.js';

async function assertUnitNotInUse(context: TransactionContext, unit: Unit): Promise<void> {
  if (await context.units.isInUse(unit.id)) {
    throw new ConflictError('Unité encore utilisée comme unité de base par des produits actifs');
  }
}

export function createUnitUseCases(deps: EntityDeps) {
  return createEntityUseCases({
    ...deps,
    entityType: 'Unit',
    actionPrefix: 'UNIT',
    label: 'Unité',
    store: (context) => context.units,
    idOf: (unit) => unit.id,
    snapshot: (unit) => ({ code: unit.code, name: unit.name }),
    beforeArchive: assertUnitNotInUse,
  });
}

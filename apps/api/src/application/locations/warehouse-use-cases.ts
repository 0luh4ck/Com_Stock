import type { Warehouse } from '@stock/shared';
import { ConflictError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { createEntityUseCases } from '../shared/crud/entity-use-cases.js';
import type { EntityDeps } from '../shared/entity-deps.js';

async function assertNoActiveLocations(
  context: TransactionContext,
  warehouse: Warehouse,
): Promise<void> {
  if (await context.warehouses.hasActiveLocations(warehouse.id)) {
    throw new ConflictError('Entrepôt contenant encore des emplacements actifs');
  }
}

export function createWarehouseUseCases(deps: EntityDeps) {
  return createEntityUseCases({
    ...deps,
    entityType: 'Warehouse',
    actionPrefix: 'WAREHOUSE',
    label: 'Entrepôt',
    store: (context) => context.warehouses,
    idOf: (warehouse) => warehouse.id,
    snapshot: (warehouse) => ({ code: warehouse.code, name: warehouse.name }),
    beforeArchive: assertNoActiveLocations,
  });
}

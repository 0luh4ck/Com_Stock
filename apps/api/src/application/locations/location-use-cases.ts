import { createEntityUseCases } from '../shared/crud/entity-use-cases.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { assertLocationArchivable, assertLocationCreatable } from './location-guards.js';

export function createLocationUseCases(deps: EntityDeps) {
  return createEntityUseCases({
    ...deps,
    entityType: 'Location',
    actionPrefix: 'LOCATION',
    label: 'Emplacement',
    store: (context) => context.locations,
    idOf: (location) => location.id,
    snapshot: (location) => ({ ...location }),
    beforeCreate: assertLocationCreatable,
    beforeArchive: assertLocationArchivable,
  });
}

import type { Page } from '../../../domain/shared/entity-store.js';
import type { EntityConfig } from '../entity-config.js';

export function createListEntities<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return (query: Query): Promise<Page<Entity>> =>
    config.unitOfWork.run((context) => config.store(context).list(query));
}

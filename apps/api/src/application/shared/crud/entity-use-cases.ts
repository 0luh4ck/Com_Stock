import type { EntityConfig } from '../entity-config.js';
import { createArchiveEntity } from './archive-entity.js';
import { createCreateEntity } from './create-entity.js';
import { createGetEntity } from './get-entity.js';
import { createListEntities } from './list-entities.js';
import { createUpdateEntity } from './update-entity.js';

export function createEntityUseCases<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return {
    get: createGetEntity(config),
    list: createListEntities(config),
    create: createCreateEntity(config),
    update: createUpdateEntity(config),
    archive: createArchiveEntity(config),
  };
}

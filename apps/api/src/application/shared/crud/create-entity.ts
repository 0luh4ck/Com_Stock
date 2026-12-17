import type { Actor } from '../actor.js';
import type { EntityConfig } from '../entity-config.js';
import { recordChange } from '../entity-audit.js';

export function createCreateEntity<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return (data: Create, actor: Actor): Promise<Entity> =>
    config.unitOfWork.run(async (context) => {
      await config.beforeCreate?.(context, data);
      const entity = await config.store(context).create(data);
      const { entityType, actionPrefix } = config;
      const change = {
        entityType,
        action: `${actionPrefix}_CREATED`,
        entityId: config.idOf(entity),
      };
      await recordChange(context, actor, { ...change, after: config.snapshot(entity) });
      return entity;
    });
}

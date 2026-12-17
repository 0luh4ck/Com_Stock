import { NotFoundError } from '../../../domain/shared/errors.js';
import type { Actor } from '../actor.js';
import { recordChange } from '../entity-audit.js';
import type { EntityConfig } from '../entity-config.js';

export function createUpdateEntity<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return (id: string, patch: Patch, actor: Actor): Promise<Entity> =>
    config.unitOfWork.run(async (context) => {
      await config.beforeUpdate?.(context, patch);
      const store = config.store(context);
      const before = await store.findById(id);
      if (!before) throw new NotFoundError(`${config.label} introuvable`);
      const after = await store.update(id, patch);
      const { entityType, actionPrefix } = config;
      const change = { entityType, action: `${actionPrefix}_UPDATED`, entityId: id };
      await recordChange(context, actor, {
        ...change,
        before: config.snapshot(before),
        after: config.snapshot(after),
      });
      return after;
    });
}

import { NotFoundError } from '../../../domain/shared/errors.js';
import type { Actor } from '../actor.js';
import { recordChange } from '../entity-audit.js';
import type { EntityConfig } from '../entity-config.js';

export function createArchiveEntity<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return (id: string, actor: Actor): Promise<void> =>
    config.unitOfWork.run(async (context) => {
      const store = config.store(context);
      const before = await store.findById(id);
      if (!before) throw new NotFoundError(`${config.label} introuvable`);
      await config.beforeArchive?.(context, before);
      await store.archive(id, config.clock.now());
      const { entityType, actionPrefix } = config;
      const change = { entityType, action: `${actionPrefix}_ARCHIVED`, entityId: id };
      await recordChange(context, actor, { ...change, before: config.snapshot(before) });
    });
}

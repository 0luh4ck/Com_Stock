import { NotFoundError } from '../../../domain/shared/errors.js';
import type { EntityConfig } from '../entity-config.js';

export function createGetEntity<Entity, Create, Patch, Query>(
  config: EntityConfig<Entity, Create, Patch, Query>,
) {
  return (id: string): Promise<Entity> =>
    config.unitOfWork.run(async (context) => {
      const entity = await config.store(context).findById(id);
      if (!entity) throw new NotFoundError(`${config.label} introuvable`);
      return entity;
    });
}

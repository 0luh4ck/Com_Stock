import type { Clock } from '../../domain/shared/clock.js';
import type { EntityStore } from '../../domain/shared/entity-store.js';
import type { Json } from '../../domain/shared/json.js';
import type { TransactionContext, UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface EntityConfig<Entity, Create, Patch, Query> {
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
  readonly entityType: string;
  readonly actionPrefix: string;
  readonly label: string;
  readonly store: (context: TransactionContext) => EntityStore<Entity, Create, Patch, Query>;
  readonly idOf: (entity: Entity) => string;
  readonly snapshot: (entity: Entity) => Json;
  readonly beforeCreate?: (context: TransactionContext, data: Create) => Promise<void>;
  readonly beforeUpdate?: (context: TransactionContext, patch: Patch) => Promise<void>;
  readonly beforeArchive?: (context: TransactionContext, entity: Entity) => Promise<void>;
}

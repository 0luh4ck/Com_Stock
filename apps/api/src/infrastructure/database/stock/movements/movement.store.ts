import type { MovementStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { listMovements } from './movement-list.query.js';
import { MOVEMENT_SELECT, toMovement } from './movement-select.js';

export function createMovementStore(db: DatabaseClient): MovementStore {
  return {
    create: async (movement) =>
      toMovement(await db.stockMovement.create({ data: movement, select: MOVEMENT_SELECT })),
    list: (query) => listMovements(db, query),
    earliestOccurredAt: async () => {
      const result = await db.stockMovement.aggregate({ _min: { occurredAt: true } });
      return result._min.occurredAt;
    },
  };
}

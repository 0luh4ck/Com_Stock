import type { EntityDeps } from '../shared/entity-deps.js';

export interface StockDeps extends EntityDeps {
  readonly newId: () => string;
}

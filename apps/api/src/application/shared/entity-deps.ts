import type { Clock } from '../../domain/shared/clock.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface EntityDeps {
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
}

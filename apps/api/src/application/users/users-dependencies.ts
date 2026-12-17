import type { PasswordHasher } from '../../domain/auth/auth-ports.js';
import type { Clock } from '../../domain/shared/clock.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface UsersDependencies {
  readonly unitOfWork: UnitOfWork;
  readonly passwordHasher: PasswordHasher;
  readonly clock: Clock;
}

export interface Actor {
  readonly userId: string;
  readonly ipAddress: string | null;
}

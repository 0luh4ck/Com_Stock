import type {
  AccessTokenService,
  PasswordHasher,
  TokenGenerator,
} from '../../domain/auth/auth-ports.js';
import type { LockoutConfig } from '../../domain/auth/login-policy.js';
import type { Clock } from '../../domain/shared/clock.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface AuthDependencies {
  readonly unitOfWork: UnitOfWork;
  readonly passwordHasher: PasswordHasher;
  readonly accessTokens: AccessTokenService;
  readonly tokenGenerator: TokenGenerator;
  readonly clock: Clock;
  readonly lockout: LockoutConfig;
  readonly refreshTtlDays: number;
  readonly inactivityMinutes: number;
  readonly dummyPasswordHash: string;
}

export interface SessionTokens {
  readonly accessToken: string;
  readonly expiresInSeconds: number;
  readonly refreshToken: string;
  readonly refreshExpiresAt: Date;
}

import type { AuditRepository } from '../audit/audit-ports.js';
import type { RefreshTokenRepository } from '../auth/auth-ports.js';
import type { UserRepository } from '../users/user-ports.js';

export interface TransactionContext {
  readonly users: UserRepository;
  readonly refreshTokens: RefreshTokenRepository;
  readonly audit: AuditRepository;
}

export interface UnitOfWork {
  run<Result>(work: (context: TransactionContext) => Promise<Result>): Promise<Result>;
}

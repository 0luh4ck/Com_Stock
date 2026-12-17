import { SessionExpiredError, UnauthenticatedError } from '../../domain/auth/auth-errors.js';
import type { RefreshDecision } from '../../domain/auth/session-policy.js';
import type { DomainError } from '../../domain/shared/errors.js';

export interface Rejection {
  readonly action: string;
  readonly error: DomainError;
  readonly ipAddress: string | null;
}

export function inactiveUserRejection(ipAddress: string | null): Rejection {
  return { action: 'REFRESH_USER_INACTIVE', error: new UnauthenticatedError(), ipAddress };
}

export function rejectionFor(
  decision: Exclude<RefreshDecision, 'ROTATE'>,
  ipAddress: string | null,
): Rejection {
  if (decision === 'REUSED') {
    return { action: 'REFRESH_REUSE_DETECTED', error: new UnauthenticatedError(), ipAddress };
  }
  return { action: 'SESSION_EXPIRED', error: new SessionExpiredError(), ipAddress };
}

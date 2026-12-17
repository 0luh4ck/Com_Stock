import { UnauthenticatedError } from '../../domain/auth/auth-errors.js';
import type { RefreshTokenRecord } from '../../domain/auth/auth-ports.js';
import { classifyRefreshToken } from '../../domain/auth/session-policy.js';
import type { DomainError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { AuthDependencies } from './auth-dependencies.js';
import { issueSession } from './issue-session.js';
import { toLoginResult, type LoginResult } from './login-result.js';
import { inactiveUserRejection, rejectionFor, type Rejection } from './refresh-rejections.js';

export interface RefreshInput {
  readonly rawToken: string;
  readonly ipAddress: string | null;
}

type Outcome =
  | { readonly kind: 'ok'; readonly result: LoginResult }
  | { readonly kind: 'rejected'; readonly error: DomainError };

async function rejectAndRevoke(
  context: TransactionContext,
  dependencies: AuthDependencies,
  record: RefreshTokenRecord,
  rejection: Rejection,
): Promise<Outcome> {
  await context.refreshTokens.revokeFamily(record.familyId, dependencies.clock.now());
  const { action, ipAddress } = rejection;
  const entry = {
    action,
    ipAddress,
    entityType: 'RefreshToken',
    actorId: record.userId,
    entityId: record.id,
  };
  await context.audit.record(buildAuditEntry(entry));
  return { kind: 'rejected', error: rejection.error };
}

async function rotate(
  context: TransactionContext,
  dependencies: AuthDependencies,
  record: RefreshTokenRecord,
  ipAddress: string | null,
): Promise<Outcome> {
  const user = await context.users.findById(record.userId);
  if (!user?.isActive) {
    return rejectAndRevoke(context, dependencies, record, inactiveUserRejection(ipAddress));
  }
  await context.refreshTokens.markRotated(record.id, dependencies.clock.now());
  const session = await issueSession(context, dependencies, user, record.familyId);
  return { kind: 'ok', result: toLoginResult(user, session) };
}

async function refreshInTransaction(
  context: TransactionContext,
  dependencies: AuthDependencies,
  input: RefreshInput,
): Promise<Outcome> {
  const hash = dependencies.tokenGenerator.hash(input.rawToken);
  const record = await context.refreshTokens.findByHash(hash);
  if (!record) return { kind: 'rejected', error: new UnauthenticatedError() };
  const now = dependencies.clock.now();
  const decision = classifyRefreshToken(record, now, dependencies.inactivityMinutes);
  if (decision === 'ROTATE') return rotate(context, dependencies, record, input.ipAddress);
  return rejectAndRevoke(context, dependencies, record, rejectionFor(decision, input.ipAddress));
}

export function createRefreshUseCase(dependencies: AuthDependencies) {
  return async (input: RefreshInput): Promise<LoginResult> => {
    const run = (context: TransactionContext) => refreshInTransaction(context, dependencies, input);
    const outcome = await dependencies.unitOfWork.run(run);
    if (outcome.kind === 'rejected') throw outcome.error;
    return outcome.result;
  };
}

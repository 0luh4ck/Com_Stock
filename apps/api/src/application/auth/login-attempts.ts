import type { AuditEntry } from '../../domain/audit/audit-ports.js';
import { CLEAN_LOGIN_STATE, isLocked, stateAfterFailure } from '../../domain/auth/login-policy.js';
import type { Json } from '../../domain/shared/json.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { User } from '../../domain/users/user.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { AuthDependencies } from './auth-dependencies.js';
import { issueSession } from './issue-session.js';
import type { LoginInput } from './login.use-case.js';
import { toLoginResult, type LoginResult } from './login-result.js';

function failureEntry(
  input: LoginInput,
  user: User | null,
  action: string,
  after: Json,
): AuditEntry {
  const actorId = user?.id ?? null;
  return buildAuditEntry({
    action,
    entityType: 'User',
    actorId,
    entityId: actorId,
    ipAddress: input.ipAddress,
    after,
  });
}

async function lockIfNeeded(
  context: TransactionContext,
  dependencies: AuthDependencies,
  input: LoginInput,
  user: User,
): Promise<void> {
  const now = dependencies.clock.now();
  if (isLocked(user, now)) return;
  const next = stateAfterFailure(user, now, dependencies.lockout);
  await context.users.update(user.id, next);
  if (next.lockedUntil === null) return;
  const after = { lockedUntil: next.lockedUntil.toISOString() };
  await context.audit.record(failureEntry(input, user, 'ACCOUNT_LOCKED', after));
}

export async function recordFailure(
  context: TransactionContext,
  dependencies: AuthDependencies,
  input: LoginInput,
  user: User | null,
): Promise<void> {
  await context.audit.record(failureEntry(input, user, 'LOGIN_FAILED', { email: input.email }));
  if (user) await lockIfNeeded(context, dependencies, input, user);
}

export async function recordSuccess(
  context: TransactionContext,
  dependencies: AuthDependencies,
  user: User,
  ipAddress: string | null,
): Promise<LoginResult> {
  const lastLoginAt = dependencies.clock.now();
  const updated = await context.users.update(user.id, { ...CLEAN_LOGIN_STATE, lastLoginAt });
  const entry = {
    action: 'LOGIN_SUCCESS',
    entityType: 'User',
    actorId: user.id,
    entityId: user.id,
    ipAddress,
  };
  await context.audit.record(buildAuditEntry(entry));
  const familyId = dependencies.tokenGenerator.newFamilyId();
  return toLoginResult(updated, await issueSession(context, dependencies, updated, familyId));
}

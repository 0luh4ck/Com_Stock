import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { AuthDependencies } from './auth-dependencies.js';

export interface LogoutInput {
  readonly rawToken: string | null;
  readonly ipAddress: string | null;
}

async function revokeSession(
  context: TransactionContext,
  dependencies: AuthDependencies,
  input: { readonly hash: string; readonly ipAddress: string | null },
): Promise<void> {
  const record = await context.refreshTokens.findByHash(input.hash);
  if (!record) return;
  await context.refreshTokens.revokeFamily(record.familyId, dependencies.clock.now());
  const entry = {
    action: 'LOGOUT',
    entityType: 'User',
    actorId: record.userId,
    entityId: record.userId,
  };
  await context.audit.record(buildAuditEntry({ ...entry, ipAddress: input.ipAddress }));
}

export function createLogoutUseCase(dependencies: AuthDependencies) {
  return async (input: LogoutInput): Promise<void> => {
    if (input.rawToken === null) return;
    const hash = dependencies.tokenGenerator.hash(input.rawToken);
    await dependencies.unitOfWork.run((context) =>
      revokeSession(context, dependencies, { hash, ipAddress: input.ipAddress }),
    );
  };
}

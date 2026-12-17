import { ConflictError, NotFoundError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { Actor, UsersDependencies } from './users-dependencies.js';
import { toAuditSnapshot } from './user-view.js';

async function deleteInTransaction(
  context: TransactionContext,
  dependencies: UsersDependencies,
  target: { readonly id: string; readonly actor: Actor },
): Promise<void> {
  const before = await context.users.findById(target.id);
  if (!before) throw new NotFoundError('Utilisateur introuvable');
  const now = dependencies.clock.now();
  await context.users.softDelete(target.id, now);
  await context.refreshTokens.revokeAllForUser(target.id, now);
  const { actor } = target;
  const entry = {
    action: 'USER_DELETED',
    entityType: 'User',
    entityId: target.id,
    actorId: actor.userId,
    ipAddress: actor.ipAddress,
  };
  await context.audit.record(buildAuditEntry({ ...entry, before: toAuditSnapshot(before) }));
}

export function createDeleteUserUseCase(dependencies: UsersDependencies) {
  return async (id: string, actor: Actor): Promise<void> => {
    if (id === actor.userId)
      throw new ConflictError('Un administrateur ne peut pas se supprimer lui-même');
    await dependencies.unitOfWork.run((context) =>
      deleteInTransaction(context, dependencies, { id, actor }),
    );
  };
}

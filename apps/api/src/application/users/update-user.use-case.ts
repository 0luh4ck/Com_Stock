import type { PublicUser, UpdateUserBody } from '@stock/shared';
import { ConflictError, NotFoundError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { User, UserPatch } from '../../domain/users/user.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { Actor, UsersDependencies } from './users-dependencies.js';
import { toAuditSnapshot, toPublicUser } from './user-view.js';

function assertNotSelfLockout(id: string, actor: Actor, input: UpdateUserBody): void {
  const demotes = input.role !== undefined && input.role !== 'ADMIN';
  if (id === actor.userId && (input.isActive === false || demotes)) {
    throw new ConflictError(
      'Un administrateur ne peut pas se désactiver ni se rétrograder lui-même',
    );
  }
}

async function buildPatch(
  dependencies: UsersDependencies,
  input: UpdateUserBody,
): Promise<UserPatch> {
  const passwordHash =
    input.password === undefined ? null : await dependencies.passwordHasher.hash(input.password);
  return {
    ...(input.displayName === undefined ? {} : { displayName: input.displayName }),
    ...(input.role === undefined ? {} : { role: input.role }),
    ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
    ...(passwordHash === null ? {} : { passwordHash }),
  };
}

async function auditUpdate(
  context: TransactionContext,
  change: { readonly id: string; readonly patch: UserPatch; readonly actor: Actor },
  states: { readonly before: User; readonly after: User },
): Promise<void> {
  const { id, patch, actor } = change;
  const snapshot = toAuditSnapshot(states.after, {
    passwordChanged: patch.passwordHash !== undefined,
  });
  const entry = {
    action: 'USER_UPDATED',
    entityType: 'User',
    entityId: id,
    actorId: actor.userId,
    ipAddress: actor.ipAddress,
  };
  await context.audit.record(
    buildAuditEntry({ ...entry, before: toAuditSnapshot(states.before), after: snapshot }),
  );
}

async function updateInTransaction(
  context: TransactionContext,
  dependencies: UsersDependencies,
  change: { readonly id: string; readonly patch: UserPatch; readonly actor: Actor },
): Promise<PublicUser> {
  const { id, patch } = change;
  const before = await context.users.findById(id);
  if (!before) throw new NotFoundError('Utilisateur introuvable');
  const after = await context.users.update(id, patch);
  if (patch.passwordHash !== undefined || patch.isActive === false) {
    await context.refreshTokens.revokeAllForUser(id, dependencies.clock.now());
  }
  await auditUpdate(context, change, { before, after });
  return toPublicUser(after);
}

export function createUpdateUserUseCase(dependencies: UsersDependencies) {
  return async (id: string, input: UpdateUserBody, actor: Actor): Promise<PublicUser> => {
    assertNotSelfLockout(id, actor, input);
    const patch = await buildPatch(dependencies, input);
    return dependencies.unitOfWork.run((context) =>
      updateInTransaction(context, dependencies, { id, patch, actor }),
    );
  };
}

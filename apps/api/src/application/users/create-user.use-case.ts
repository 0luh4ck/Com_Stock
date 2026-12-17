import type { CreateUserBody, PublicUser } from '@stock/shared';
import { ConflictError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { Actor, UsersDependencies } from './users-dependencies.js';
import { toAuditSnapshot, toPublicUser } from './user-view.js';

async function createInTransaction(
  context: TransactionContext,
  input: CreateUserBody,
  passwordHash: string,
  actor: Actor,
): Promise<PublicUser> {
  if (await context.users.emailExists(input.email))
    throw new ConflictError('Adresse e-mail déjà utilisée');
  const { email, displayName, role } = input;
  const user = await context.users.create({ email, displayName, role, passwordHash });
  const entry = {
    action: 'USER_CREATED',
    entityType: 'User',
    entityId: user.id,
    ...actorFields(actor),
  };
  await context.audit.record(buildAuditEntry({ ...entry, after: toAuditSnapshot(user) }));
  return toPublicUser(user);
}

function actorFields(actor: Actor): { actorId: string; ipAddress: string | null } {
  return { actorId: actor.userId, ipAddress: actor.ipAddress };
}

export function createCreateUserUseCase(dependencies: UsersDependencies) {
  return async (input: CreateUserBody, actor: Actor): Promise<PublicUser> => {
    const passwordHash = await dependencies.passwordHasher.hash(input.password);
    return dependencies.unitOfWork.run((context) =>
      createInTransaction(context, input, passwordHash, actor),
    );
  };
}

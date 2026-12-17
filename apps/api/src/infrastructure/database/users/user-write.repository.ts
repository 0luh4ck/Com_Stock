import { ConflictError } from '../../../domain/shared/errors.js';
import type { NewUser, UserPatch } from '../../../domain/users/user.js';
import type { DatabaseClient } from '../database-client.js';

function isEmailDuplicate(error: unknown): boolean {
  return error instanceof Error && error.message.includes('users_email_lower_key');
}

export function createUserWriteMethods(db: DatabaseClient) {
  return {
    create: async (data: NewUser) => {
      try {
        return await db.user.create({ data });
      } catch (error: unknown) {
        if (isEmailDuplicate(error)) throw new ConflictError('Adresse e-mail déjà utilisée');
        throw error;
      }
    },
    update: (id: string, patch: UserPatch) => db.user.update({ where: { id }, data: patch }),
    softDelete: async (id: string, at: Date) => {
      await db.user.update({ where: { id }, data: { deletedAt: at, isActive: false } });
    },
  };
}

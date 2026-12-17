import type { UserListQuery } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { emailEquals, listUsers } from './user-list.query.js';

export function createUserReadMethods(db: DatabaseClient) {
  return {
    findById: (id: string) => db.user.findFirst({ where: { id, deletedAt: null } }),
    findByEmail: (email: string) =>
      db.user.findFirst({ where: { ...emailEquals(email), deletedAt: null } }),
    emailExists: async (email: string) => (await db.user.count({ where: emailEquals(email) })) > 0,
    list: (query: UserListQuery) => listUsers(db, query),
  };
}

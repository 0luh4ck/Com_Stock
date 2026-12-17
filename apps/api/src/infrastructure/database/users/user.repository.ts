import type { UserRepository } from '../../../domain/users/user-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createUserReadMethods } from './user-read.repository.js';
import { createUserWriteMethods } from './user-write.repository.js';

export function createUserRepository(db: DatabaseClient): UserRepository {
  return { ...createUserReadMethods(db), ...createUserWriteMethods(db) };
}

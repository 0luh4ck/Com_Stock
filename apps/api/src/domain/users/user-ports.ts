import type { UserListQuery } from '@stock/shared';
import type { NewUser, User, UserPatch } from './user.js';

export interface UserPage {
  readonly items: readonly User[];
  readonly total: number;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  emailExists(email: string): Promise<boolean>;
  list(query: UserListQuery): Promise<UserPage>;
  create(data: NewUser): Promise<User>;
  update(id: string, patch: UserPatch): Promise<User>;
  softDelete(id: string, at: Date): Promise<void>;
}

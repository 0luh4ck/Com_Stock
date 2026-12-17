import type { Role } from '@stock/shared';

export interface User {
  readonly id: string;
  readonly email: string;
  readonly passwordHash: string;
  readonly displayName: string;
  readonly role: Role;
  readonly isActive: boolean;
  readonly failedLoginCount: number;
  readonly lockedUntil: Date | null;
  readonly lastLoginAt: Date | null;
  readonly createdAt: Date;
}

export interface NewUser {
  readonly email: string;
  readonly passwordHash: string;
  readonly displayName: string;
  readonly role: Role;
}

export interface UserPatch {
  readonly passwordHash?: string;
  readonly displayName?: string;
  readonly role?: Role;
  readonly isActive?: boolean;
  readonly failedLoginCount?: number;
  readonly lockedUntil?: Date | null;
  readonly lastLoginAt?: Date;
}

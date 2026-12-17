import type { PublicUser } from '@stock/shared';
import type { Json } from '../../domain/shared/json.js';
import type { User } from '../../domain/users/user.js';

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toAuditSnapshot(user: User, extra: Record<string, boolean> = {}): Json {
  return {
    ...extra,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
  };
}

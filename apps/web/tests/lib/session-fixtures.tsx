import type { PublicUser, Role } from '@stock/shared';
import type { ReactNode } from 'react';
import { SessionContext } from '@/features/auth/hooks/session-context';

export function userWithRole(role: Role): PublicUser {
  return {
    id: '0192a284-f618-7458-8ae3-35dae5e183b6',
    email: 'u@stock.local',
    displayName: 'Utilisateur',
    role,
    isActive: true,
    lastLoginAt: null,
    createdAt: '2026-12-17T17:04:10.317Z',
  };
}

export function WithRole({ role, children }: { role: Role; children: ReactNode }) {
  const value = {
    status: 'authenticated' as const,
    user: userWithRole(role),
    signIn: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

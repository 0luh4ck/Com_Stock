import type { PublicUser } from '@stock/shared';
import { useEffect, useMemo, useState } from 'react';
import { login, logout } from '@/lib/api/auth-api';
import { refreshSession } from '@/lib/api/session-refresh';
import type { SessionStatus, SessionValue } from './session-context';

type Setters = {
  readonly setUser: (user: PublicUser | null) => void;
  readonly setStatus: (status: SessionStatus) => void;
};

function useSessionRestore({ setUser, setStatus }: Setters): void {
  useEffect(() => {
    void refreshSession().then((session) => {
      setUser(session?.user ?? null);
      setStatus(session ? 'authenticated' : 'anonymous');
    });
  }, [setUser, setStatus]);
}

export function useSessionState(): SessionValue {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<SessionStatus>('loading');
  useSessionRestore({ setUser, setStatus });
  return useMemo(() => {
    const signIn = async (email: string, password: string) => {
      setUser((await login(email, password)).user);
      setStatus('authenticated');
    };
    const signOut = async () => {
      await logout();
      setUser(null);
      setStatus('anonymous');
    };
    return { status, user, signIn, signOut };
  }, [status, user]);
}

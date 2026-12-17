import type { ReactNode } from 'react';
import { SessionContext } from './session-context';
import { useSessionState } from './use-session-state';

export function SessionProvider({ children }: { readonly children: ReactNode }) {
  return <SessionContext.Provider value={useSessionState()}>{children}</SessionContext.Provider>;
}

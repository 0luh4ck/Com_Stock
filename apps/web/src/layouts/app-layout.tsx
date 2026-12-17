import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks/session-context';
import { useAlertStream } from '@/features/alerts/hooks/use-alert-stream';
import { AppDrawer } from './app-drawer';
import { AppHeader } from './app-header';
import { SkipLink } from './skip-link';

function AppContent() {
  return (
    <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 p-6">
      <Outlet />
    </main>
  );
}

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useSession();
  useAlertStream(user !== null);
  const toggle = (next: boolean) => () => {
    setOpen(next);
  };
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <SkipLink />
      <AppDrawer open={open} onClose={toggle(false)} />
      <div className="flex min-w-0 flex-col">
        <AppHeader onOpenMenu={toggle(true)} />
        <AppContent />
      </div>
    </div>
  );
}

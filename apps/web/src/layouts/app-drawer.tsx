import { cn } from '@/lib/utils';
import { Sidebar } from './sidebar';

const drawerClass =
  'bg-card fixed inset-y-0 left-0 z-30 w-60 border-r transition-transform duration-200 md:static md:translate-x-0';

interface DrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function AppDrawer({ open, onClose }: DrawerProps) {
  return (
    <>
      <aside className={cn(drawerClass, open ? 'translate-x-0' : '-translate-x-full')}>
        <Sidebar onNavigate={onClose} />
      </aside>
      {open && (
        <button
          aria-label="Fermer le menu"
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
}

import { hasPermission } from '@stock/shared';
import { Boxes } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSession } from '@/features/auth/hooks/session-context';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './nav-items';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-150 md:h-9',
    isActive
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  );

function Brand() {
  return (
    <div className="flex items-center gap-2 px-3 text-lg font-semibold tracking-tight">
      <Boxes strokeWidth={1.75} className="text-primary size-5" aria-hidden />
      Stock
    </div>
  );
}

export function Sidebar({ onNavigate }: { readonly onNavigate: () => void }) {
  const { user } = useSession();
  const items = NAV_ITEMS.filter((item) => user && hasPermission(user.role, item.permission));
  return (
    <nav aria-label="Navigation principale" className="flex h-full flex-col gap-6 p-4">
      <Brand />
      <ul className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink to={to} end className={linkClass} onClick={onNavigate}>
              <Icon strokeWidth={1.75} className="size-4" aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

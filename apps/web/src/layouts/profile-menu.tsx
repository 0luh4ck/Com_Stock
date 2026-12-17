import { ROLE_LABELS, type PublicUser } from '@stock/shared';
import { LogOut, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSession } from '@/features/auth/hooks/session-context';

function Identity({ user }: { readonly user: PublicUser }) {
  return (
    <DropdownMenuLabel>
      <p>{user.displayName}</p>
      <p className="text-muted-foreground text-xs font-normal">{ROLE_LABELS[user.role]}</p>
    </DropdownMenuLabel>
  );
}

function Trigger({ user }: { readonly user: PublicUser }) {
  return (
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="h-11 gap-2 md:h-9" aria-label="Menu du profil">
        <UserRound strokeWidth={1.75} aria-hidden />
        <span className="hidden sm:inline">{user.displayName}</span>
      </Button>
    </DropdownMenuTrigger>
  );
}

export function ProfileMenu() {
  const { user, signOut } = useSession();
  if (!user) return null;
  return (
    <DropdownMenu>
      <Trigger user={user} />
      <DropdownMenuContent align="end" className="w-56">
        <Identity user={user} />
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut strokeWidth={1.75} aria-hidden />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

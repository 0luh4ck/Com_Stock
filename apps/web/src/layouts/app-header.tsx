import { Menu } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { ProfileMenu } from './profile-menu';

export function AppHeader({ onOpenMenu }: { readonly onOpenMenu: () => void }) {
  return (
    <header className="bg-card/80 sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-4 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        className="size-11 md:hidden"
        aria-label="Ouvrir le menu"
        onClick={onOpenMenu}
      >
        <Menu strokeWidth={1.75} />
      </Button>
      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}

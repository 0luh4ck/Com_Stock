import { ThemeToggle } from '@/components/theme-toggle';
import { AlertsBell } from '@/features/alerts/components/alerts-bell';
import { SearchTrigger } from '@/features/search/components/search-trigger';
import { MenuButton } from './menu-button';
import { ProfileMenu } from './profile-menu';

export function AppHeader({ onOpenMenu }: { readonly onOpenMenu: () => void }) {
  return (
    <header className="bg-card/80 sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-4 backdrop-blur">
      <MenuButton onOpen={onOpenMenu} />
      <div className="ml-auto flex items-center gap-1">
        <SearchTrigger />
        <AlertsBell />
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}

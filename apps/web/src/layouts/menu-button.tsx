import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MenuButton({ onOpen }: { readonly onOpen: () => void }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-11 md:hidden"
      aria-label="Ouvrir le menu"
      onClick={onOpen}
    >
      <Menu strokeWidth={1.75} aria-hidden />
    </Button>
  );
}

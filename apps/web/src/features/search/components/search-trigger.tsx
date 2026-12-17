import { Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { usePaletteShortcut } from '../hooks/use-palette-shortcut';
import { CommandPalette } from './command-palette';

function TriggerButton({ onOpen }: { readonly onOpen: () => void }) {
  return (
    <Button
      variant="outline"
      className="text-muted-foreground h-11 gap-2 md:h-9"
      aria-label="Ouvrir la recherche"
      onClick={onOpen}
    >
      <Search strokeWidth={1.75} aria-hidden />
      <span className="hidden sm:inline">Rechercher</span>
      <kbd className="hidden font-mono text-xs sm:inline">Ctrl K</kbd>
    </Button>
  );
}

export function SearchTrigger() {
  const { open, setOpen } = usePaletteShortcut();
  const [text, setText] = useState('');
  return (
    <>
      <TriggerButton
        onOpen={() => {
          setOpen(true);
        }}
      />
      <CommandPalette open={open} onOpenChange={setOpen} text={text} onText={setText} />
    </>
  );
}

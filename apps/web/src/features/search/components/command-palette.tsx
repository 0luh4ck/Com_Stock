import { CommandDialog, CommandInput, CommandList } from '@/components/ui/command';
import { PaletteResults } from './palette-results';

const PLACEHOLDER = 'Produit, SKU, code-barres, emplacement…';

interface CommandPaletteProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly text: string;
  readonly onText: (text: string) => void;
}

export function CommandPalette({ open, onOpenChange, text, onText }: CommandPaletteProps) {
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Recherche"
      description="Rechercher"
    >
      <CommandInput placeholder={PLACEHOLDER} value={text} onValueChange={onText} />
      <CommandList>
        <PaletteResults text={text} onClose={onOpenChange} />
      </CommandList>
    </CommandDialog>
  );
}

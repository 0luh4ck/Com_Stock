import { Button } from '@/components/ui/button';
import type { MovementKind } from '../api/movements-api';

const KINDS: readonly { readonly kind: MovementKind; readonly label: string }[] = [
  { kind: 'receipts', label: 'Entrée' },
  { kind: 'issues', label: 'Sortie' },
];

interface KindSwitchProps {
  readonly kind: MovementKind;
  readonly onChange: (kind: MovementKind) => void;
}

export function KindSwitch({ kind, onChange }: KindSwitchProps) {
  return (
    <div role="group" aria-label="Type de mouvement" className="mt-4 mb-6 flex gap-2">
      {KINDS.map((entry) => (
        <Button
          key={entry.kind}
          variant={kind === entry.kind ? 'default' : 'outline'}
          aria-pressed={kind === entry.kind}
          className="h-11"
          onClick={() => {
            onChange(entry.kind);
          }}
        >
          {entry.label}
        </Button>
      ))}
    </div>
  );
}

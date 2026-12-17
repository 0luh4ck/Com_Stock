import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

const ICON_CLASS = 'text-muted-foreground absolute top-2.5 left-3 size-4';

interface SearchBoxProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function SearchBox({ label, value, onChange }: SearchBoxProps) {
  return (
    <div className="relative max-w-sm">
      <Search strokeWidth={1.75} className={ICON_CLASS} aria-hidden />
      <Input
        type="search"
        aria-label={label}
        placeholder={`${label}…`}
        autoComplete="off"
        spellCheck={false}
        name="recherche"
        className="pl-9"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </div>
  );
}

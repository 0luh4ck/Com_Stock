import type { LucideIcon } from 'lucide-react';
import { CommandGroup, CommandItem } from '@/components/ui/command';

export interface SearchResult {
  readonly id: string;
  readonly code: string;
  readonly name: string;
}

interface SearchResultsProps {
  readonly heading: string;
  readonly icon: LucideIcon;
  readonly results: readonly SearchResult[];
  readonly onSelect: () => void;
}

export function SearchResults({ heading, icon: Icon, results, onSelect }: SearchResultsProps) {
  return (
    <CommandGroup heading={heading}>
      {results.map((result) => (
        <CommandItem key={result.id} value={result.id} onSelect={onSelect}>
          <Icon strokeWidth={1.75} aria-hidden />
          <span className="font-mono">{result.code}</span>
          <span className="text-muted-foreground">{result.name}</span>
        </CommandItem>
      ))}
    </CommandGroup>
  );
}

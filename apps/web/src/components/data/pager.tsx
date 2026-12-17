import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PagerButtonProps {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly target: number;
  readonly disabled: boolean;
  readonly onPage: (page: number) => void;
}

function PagerButton({ label, icon: Icon, target, disabled, onPage }: PagerButtonProps) {
  const go = () => {
    onPage(target);
  };
  return (
    <Button variant="outline" size="icon" aria-label={label} disabled={disabled} onClick={go}>
      <Icon strokeWidth={1.75} aria-hidden />
    </Button>
  );
}

interface PagerProps {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly onPage: (page: number) => void;
}

export function Pager({ page, pageSize, total, onPage }: PagerProps) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  const previous = { label: 'Page précédente', icon: ChevronLeft, onPage };
  const next = { label: 'Page suivante', icon: ChevronRight, onPage };
  return (
    <div className="flex items-center justify-between pt-4 text-sm">
      <span className="text-muted-foreground font-mono tabular-nums">
        Page {page} / {last} · {total} résultats
      </span>
      <div className="flex gap-2">
        <PagerButton {...previous} target={page - 1} disabled={page <= 1} />
        <PagerButton {...next} target={page + 1} disabled={page >= last} />
      </div>
    </div>
  );
}

import type { Alert } from '@stock/shared';
import { formatQuantity } from '@/lib/format';

export function AlertsList({ items }: { readonly items: readonly Alert[] }) {
  if (items.length === 0) {
    return <p className="text-muted-foreground py-8 text-center text-sm">Aucune alerte ouverte.</p>;
  }
  return (
    <ul className="divide-y rounded-lg border">
      {items.map((alert) => (
        <li key={alert.id} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
          <span className="font-mono">{alert.productId.slice(0, 8)}</span>
          <span className="text-muted-foreground font-mono tabular-nums">
            {formatQuantity(alert.quantityAtOpen)} / {formatQuantity(alert.threshold)}
          </span>
          <time dateTime={alert.openedAt} className="text-muted-foreground">
            {new Date(alert.openedAt).toLocaleString('fr-FR')}
          </time>
        </li>
      ))}
    </ul>
  );
}

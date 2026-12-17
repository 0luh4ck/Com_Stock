import { importRowErrorSchema } from '@stock/shared';
import { z } from 'zod';

export function ImportErrors({ details }: { readonly details: readonly unknown[] }) {
  const rows = z.array(importRowErrorSchema).safeParse(details);
  if (!rows.success || rows.data.length === 0) return null;
  return (
    <ul className="divide-y rounded-lg border text-sm" aria-label="Erreurs de l’import">
      {rows.data.map((error) => (
        <li key={`${error.row}-${error.column}-${error.message}`} className="flex gap-4 px-3 py-2">
          <span className="font-mono tabular-nums">Ligne {error.row}</span>
          <span className="font-mono">{error.column}</span>
          <span className="text-danger-text">{error.message}</span>
        </li>
      ))}
    </ul>
  );
}

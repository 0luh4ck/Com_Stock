import { ExactDecimal } from '../shared/decimal.js';
import type { DocumentTable, MovementLine } from './document-model.js';

const COLUMNS = ['SKU', 'Désignation', 'Emplacement', 'Quantité', 'Coût unitaire', 'Valeur'];

function toRow(line: MovementLine): readonly string[] {
  const { sku, name, locationCode, quantity, unitCost, value } = line;
  return [sku, name, locationCode, quantity, unitCost ?? '', value];
}

function totalQuantity(lines: readonly MovementLine[]): string {
  return lines.reduce((sum, line) => sum.plus(line.quantity), new ExactDecimal(0)).toString();
}

export function buildMovementNote(
  kind: 'RECEIPT' | 'DELIVERY',
  groupReference: string,
  lines: readonly MovementLine[],
): DocumentTable {
  const party = lines.find((line) => line.partyName !== null)?.partyName;
  const title = kind === 'RECEIPT' ? 'Bon de réception' : 'Bon de livraison';
  const partyLabel = party ? ` — Tiers : ${party}` : '';
  return {
    title,
    subtitle: `Référence ${groupReference}${partyLabel}`,
    columns: COLUMNS,
    rows: lines.map(toRow),
    footer: `${lines.length} ligne(s) — quantité totale ${totalQuantity(lines)}`,
  };
}

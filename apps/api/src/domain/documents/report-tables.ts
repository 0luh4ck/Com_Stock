import { ExactDecimal, toMoney } from '../shared/decimal.js';
import type { DocumentTable, InventoryReport, ValuationLine } from './document-model.js';

const INVENTORY_COLUMNS = ['SKU', 'Désignation', 'Emplacement', 'Théorique', 'Compté', 'Écart'];
const VALUATION_COLUMNS = ['SKU', 'Désignation', 'Quantité', 'Coût moyen', 'Valeur'];

export function buildInventoryReport(report: InventoryReport): DocumentTable {
  const rows = report.lines.map((line) => [
    line.sku,
    line.name,
    line.locationCode,
    line.theoretical,
    line.counted ?? '',
    line.variance ?? '',
  ]);
  return {
    title: `Rapport d'inventaire ${report.number}`,
    subtitle: `Entrepôt ${report.warehouseCode} — statut ${report.status}`,
    columns: INVENTORY_COLUMNS,
    rows,
    footer: `${rows.length} ligne(s)`,
  };
}

function averageCost(line: ValuationLine): string {
  const quantity = new ExactDecimal(line.quantity);
  return quantity.isZero() ? '0' : toMoney(new ExactDecimal(line.value).div(quantity)).toString();
}

function toValuationRow(line: ValuationLine): readonly string[] {
  return [line.sku, line.name, line.quantity, averageCost(line), line.value];
}

export function buildValuationStatement(
  lines: readonly ValuationLine[],
  method: string,
  generatedAt: string,
): DocumentTable {
  const total = lines.reduce((sum, line) => sum.plus(line.value), new ExactDecimal(0));
  const rows = lines.map(toValuationRow);
  return {
    title: 'État de valorisation',
    subtitle: `Méthode ${method} — généré le ${generatedAt}`,
    columns: VALUATION_COLUMNS,
    rows,
    footer: `${rows.length} produit(s) — valeur totale ${toMoney(total).toString()}`,
  };
}

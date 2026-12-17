import type { LabelType } from '@stock/shared';
import type {
  DocumentFile,
  DocumentTable,
  InventoryReport,
  LabelSubject,
  MovementLine,
  ValuationLine,
} from './document-model.js';

export interface DocumentStore {
  movementLines(groupReference: string, type: 'IN' | 'OUT'): Promise<readonly MovementLine[]>;
  inventoryReport(id: string): Promise<InventoryReport | null>;
  valuationLines(): Promise<readonly ValuationLine[]>;
  productLabel(id: string): Promise<LabelSubject | null>;
  locationLabel(id: string): Promise<LabelSubject | null>;
}

export interface TableRenderer {
  render(table: DocumentTable, format: 'pdf' | 'xlsx', fileName: string): Promise<DocumentFile>;
}

export interface LabelRenderer {
  render(subject: LabelSubject, type: LabelType): Promise<DocumentFile>;
}

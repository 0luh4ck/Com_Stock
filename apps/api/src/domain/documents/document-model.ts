export interface DocumentTable {
  readonly title: string;
  readonly subtitle: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly footer: string;
}

export interface DocumentFile {
  readonly fileName: string;
  readonly contentType: string;
  readonly content: Uint8Array;
}

export interface MovementLine {
  readonly sku: string;
  readonly name: string;
  readonly locationCode: string;
  readonly quantity: string;
  readonly unitCost: string | null;
  readonly value: string;
  readonly partyName: string | null;
}

export interface InventoryReportLine {
  readonly sku: string;
  readonly name: string;
  readonly locationCode: string;
  readonly theoretical: string;
  readonly counted: string | null;
  readonly variance: string | null;
}

export interface InventoryReport {
  readonly number: string;
  readonly status: string;
  readonly warehouseCode: string;
  readonly lines: readonly InventoryReportLine[];
}

export interface ValuationLine {
  readonly sku: string;
  readonly name: string;
  readonly quantity: string;
  readonly value: string;
}

export interface LabelSubject {
  readonly text: string;
  readonly caption: string;
}

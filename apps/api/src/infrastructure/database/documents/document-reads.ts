import type { DocumentStore } from '../../../domain/documents/document-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { readInventoryReport } from './inventory-report.query.js';
import { readValuationLines } from './label-and-valuation.queries.js';
import { readMovementLines } from './movement-lines.query.js';

type Reads = Pick<DocumentStore, 'movementLines' | 'inventoryReport' | 'valuationLines'>;

export function createDocumentReads(db: DatabaseClient): Reads {
  return {
    movementLines: (groupReference, type) => readMovementLines(db, groupReference, type),
    inventoryReport: (id) => readInventoryReport(db, id),
    valuationLines: () => readValuationLines(db),
  };
}

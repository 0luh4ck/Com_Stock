import {
  createLocationLabel,
  createProductLabel,
} from '../../application/documents/label.use-cases.js';
import { createMovementNote } from '../../application/documents/movement-note.use-case.js';
import {
  createInventoryReportDocument,
  createValuationDocument,
} from '../../application/documents/report-documents.use-cases.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';
import { createLabelRenderer } from '../../infrastructure/documents/label-renderer.js';
import { createTableRenderer } from '../../infrastructure/documents/table-renderer.js';

export interface DocumentServices {
  readonly receiptNote: ReturnType<typeof createMovementNote>;
  readonly deliveryNote: ReturnType<typeof createMovementNote>;
  readonly inventoryReportDocument: ReturnType<typeof createInventoryReportDocument>;
  readonly valuationDocument: ReturnType<typeof createValuationDocument>;
  readonly productLabel: ReturnType<typeof createProductLabel>;
  readonly locationLabel: ReturnType<typeof createLocationLabel>;
}

export function createDocumentServices(base: EntityDeps): DocumentServices {
  const deps = { ...base, tables: createTableRenderer(), labels: createLabelRenderer() };
  return {
    receiptNote: createMovementNote(deps, 'RECEIPT'),
    deliveryNote: createMovementNote(deps, 'DELIVERY'),
    inventoryReportDocument: createInventoryReportDocument(deps),
    valuationDocument: createValuationDocument(deps),
    productLabel: createProductLabel(deps),
    locationLabel: createLocationLabel(deps),
  };
}

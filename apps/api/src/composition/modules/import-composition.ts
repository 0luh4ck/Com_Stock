import { createImportProducts } from '../../application/imports/import-products.use-case.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';
import { createSpreadsheetReader } from '../../infrastructure/imports/xlsx-reader.js';

export interface ImportServices {
  readonly importProducts: ReturnType<typeof createImportProducts>;
}

export function createImportServices(deps: EntityDeps): ImportServices {
  const spreadsheets = createSpreadsheetReader();
  return { importProducts: createImportProducts({ unitOfWork: deps.unitOfWork, spreadsheets }) };
}

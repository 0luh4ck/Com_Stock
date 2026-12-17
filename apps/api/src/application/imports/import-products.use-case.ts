import { IMPORT_MAX_ROWS, type ImportResult } from '@stock/shared';
import { parseCsv } from '../../domain/imports/csv-parser.js';
import { decodeCsv, detectImportKind } from '../../domain/imports/file-kind.js';
import type { SpreadsheetReader } from '../../domain/imports/import-ports.js';
import { UnprocessableError } from '../../domain/shared/errors.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { validateImport } from './import-validation.js';

export interface ImportDependencies {
  readonly unitOfWork: UnitOfWork;
  readonly spreadsheets: SpreadsheetReader;
}

async function readTable(
  deps: ImportDependencies,
  filename: string,
  bytes: Uint8Array,
): Promise<string[][]> {
  const kind = detectImportKind(filename, bytes);
  const table = kind === 'csv' ? parseCsv(decodeCsv(bytes)) : await deps.spreadsheets.read(bytes);
  if (table.length - 1 > IMPORT_MAX_ROWS) {
    throw new UnprocessableError(`Le fichier dépasse ${IMPORT_MAX_ROWS} lignes`);
  }
  return table;
}

export function createImportProducts(deps: ImportDependencies) {
  return async (actor: Actor, filename: string, bytes: Uint8Array): Promise<ImportResult> => {
    const table = await readTable(deps, filename, bytes);
    return deps.unitOfWork.run(async (context) => {
      const products = await validateImport(context, table);
      await context.productImports.insertProducts(products);
      await context.audit.record({
        actorId: actor.userId,
        action: 'PRODUCTS_IMPORTED',
        entityType: 'product',
        entityId: null,
        before: null,
        after: { count: products.length, file: filename },
        ipAddress: actor.ipAddress,
      });
      return { imported: products.length };
    });
  };
}

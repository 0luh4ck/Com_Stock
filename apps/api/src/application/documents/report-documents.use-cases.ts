import type { DocumentFormat } from '@stock/shared';
import type { DocumentFile } from '../../domain/documents/document-model.js';
import {
  buildInventoryReport,
  buildValuationStatement,
} from '../../domain/documents/report-tables.js';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { DocumentDeps } from './document-deps.js';

export function createInventoryReportDocument(deps: DocumentDeps) {
  return async (id: string, format: DocumentFormat): Promise<DocumentFile> => {
    const report = await deps.unitOfWork.run((context) => context.documents.inventoryReport(id));
    if (!report) throw new NotFoundError('Inventaire introuvable');
    const table = buildInventoryReport(report);
    return deps.tables.render(table, format, `rapport-inventaire-${report.number}`);
  };
}

export function createValuationDocument(deps: DocumentDeps) {
  return async (format: DocumentFormat): Promise<DocumentFile> => {
    const { lines, method } = await deps.unitOfWork.run(async (context) => ({
      lines: await context.documents.valuationLines(),
      method: (await context.settings.find('valuation.method'))?.value ?? 'PUMP',
    }));
    const generatedAt = deps.clock.now().toISOString();
    const table = buildValuationStatement(lines, method, generatedAt);
    return deps.tables.render(table, format, 'etat-de-valorisation');
  };
}

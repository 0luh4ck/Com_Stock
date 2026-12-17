import type { TableRenderer } from '../../domain/documents/document-ports.js';
import { renderPdf } from './pdf-renderer.js';
import { renderXlsx } from './xlsx-renderer.js';

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function createTableRenderer(): TableRenderer {
  return {
    render: async (table, format, fileName) => {
      if (format === 'pdf') {
        return {
          fileName: `${fileName}.pdf`,
          contentType: 'application/pdf',
          content: await renderPdf(table),
        };
      }
      return {
        fileName: `${fileName}.xlsx`,
        contentType: XLSX_TYPE,
        content: await renderXlsx(table),
      };
    },
  };
}

import ExcelJS from 'exceljs';
import type { DocumentTable } from '../../domain/documents/document-model.js';
import { neutralizeCell } from '../../domain/documents/neutralize-cell.js';

export async function renderXlsx(table: DocumentTable): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Document');
  sheet.addRow([neutralizeCell(table.title)]);
  sheet.addRow([neutralizeCell(table.subtitle)]);
  sheet.addRow(table.columns.map(neutralizeCell));
  for (const row of table.rows) sheet.addRow(row.map(neutralizeCell));
  sheet.addRow([neutralizeCell(table.footer)]);
  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer);
}

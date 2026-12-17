import ExcelJS from 'exceljs';
import { Readable } from 'node:stream';
import type { SpreadsheetReader } from '../../domain/imports/import-ports.js';

function objectText(value: object): string {
  if ('formula' in value) return `=${String(value.formula)}`;
  if ('richText' in value && Array.isArray(value.richText)) {
    return value.richText.map((part: { text: string }) => part.text).join('');
  }
  if ('text' in value) return String(value.text);
  return value instanceof Date ? value.toISOString() : '';
}

function textOf(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  return typeof value === 'object' ? objectText(value) : String(value);
}

function rowsOf(sheet: ExcelJS.Worksheet): string[][] {
  const rows: string[][] = [];
  sheet.eachRow((row) => {
    const cells: string[] = [];
    row.eachCell({ includeEmpty: true }, (cell, column) => {
      cells[column - 1] = textOf(cell.value);
    });
    rows.push(Array.from(cells, (cell) => cell));
  });
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ''));
}

export function createSpreadsheetReader(): SpreadsheetReader {
  return {
    read: async (bytes) => {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.read(Readable.from([Buffer.from(bytes)]));
      const sheet = workbook.worksheets[0];
      return sheet ? rowsOf(sheet) : [];
    },
  };
}

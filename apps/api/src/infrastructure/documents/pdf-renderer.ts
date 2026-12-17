import PDFDocument from 'pdfkit';
import type { DocumentTable } from '../../domain/documents/document-model.js';

const MARGIN = 36;
const ROW_HEIGHT = 18;
const FONT_SIZE = 9;

function collect(document: PDFKit.PDFDocument): Promise<Uint8Array> {
  const chunks: Buffer[] = [];
  document.on('data', (chunk: Buffer) => {
    chunks.push(chunk);
  });
  return new Promise((resolve) => {
    document.on('end', () => {
      resolve(new Uint8Array(Buffer.concat(chunks)));
    });
  });
}

function drawRow(document: PDFKit.PDFDocument, cells: readonly string[], y: number): void {
  const width = (document.page.width - MARGIN * 2) / cells.length;
  cells.forEach((cell, index) => {
    document.text(cell, MARGIN + index * width, y, {
      width: width - 4,
      height: ROW_HEIGHT,
      ellipsis: true,
    });
  });
}

function drawRows(document: PDFKit.PDFDocument, table: DocumentTable): void {
  let y = document.y + 8;
  document.font('Helvetica-Bold').fontSize(FONT_SIZE);
  drawRow(document, table.columns, y);
  document.font('Helvetica');
  for (const row of table.rows) {
    y += ROW_HEIGHT;
    if (y > document.page.height - MARGIN * 2) {
      document.addPage();
      y = MARGIN;
    }
    drawRow(document, row, y);
  }
  document.text(table.footer, MARGIN, y + ROW_HEIGHT * 2);
}

export async function renderPdf(table: DocumentTable): Promise<Uint8Array> {
  const document = new PDFDocument({ size: 'A4', margin: MARGIN, compress: false });
  const done = collect(document);
  document.font('Helvetica-Bold').fontSize(16).text(table.title);
  document.font('Helvetica').fontSize(10).text(table.subtitle);
  drawRows(document, table);
  document.end();
  return done;
}

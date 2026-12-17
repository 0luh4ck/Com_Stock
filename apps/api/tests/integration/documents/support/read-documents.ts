import { Readable } from 'node:stream';
import ExcelJS from 'exceljs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { bearer, API, type Session } from '../../support/http.js';
import type { TestContext } from '../../support/app-fixture.js';

export interface Download {
  readonly status: number;
  readonly contentType: string;
  readonly disposition: string;
  readonly bytes: Uint8Array;
}

export async function download(
  context: TestContext,
  session: Session,
  url: string,
): Promise<Download> {
  const response = await context.app.inject({
    method: 'GET',
    url: `${API}${url}`,
    headers: bearer(session),
  });
  return {
    status: response.statusCode,
    contentType: String(response.headers['content-type']),
    disposition: String(response.headers['content-disposition']),
    bytes: new Uint8Array(response.rawPayload),
  };
}

export async function readPdf(bytes: Uint8Array): Promise<{ pages: number; text: string }> {
  const document = await getDocument({ data: bytes.slice() }).promise;
  const texts: string[] = [];
  for (let number = 1; number <= document.numPages; number += 1) {
    const content = await (await document.getPage(number)).getTextContent();
    texts.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
  }
  return { pages: document.numPages, text: texts.join(' ') };
}

export async function readSheetRows(bytes: Uint8Array): Promise<string[][]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.read(Readable.from([Buffer.from(bytes)]));
  const rows: string[][] = [];
  workbook.worksheets[0]?.eachRow((row) => {
    rows.push(row.values instanceof Array ? row.values.slice(1).map(String) : []);
  });
  return rows;
}

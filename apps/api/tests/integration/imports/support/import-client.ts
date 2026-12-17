import ExcelJS from 'exceljs';
import type { TestContext } from '../../support/app-fixture.js';
import { API, bearer, type Session } from '../../support/http.js';

export interface UploadResult {
  readonly status: number;
  readonly json: unknown;
}

export async function upload(
  context: TestContext,
  session: Session | null,
  filename: string,
  body: Buffer | string,
): Promise<UploadResult> {
  const response = await context.app.inject({
    method: 'POST',
    url: `${API}/imports/products?filename=${encodeURIComponent(filename)}`,
    headers: { ...(session ? bearer(session) : {}), 'content-type': 'application/octet-stream' },
    payload: body,
  });
  return { status: response.statusCode, json: response.json<unknown>() };
}

export function csvOf(count: number, prefix = 'SKU'): string {
  const lines = ['sku,name,barcode,unit,minStock,vatRate'];
  for (let index = 1; index <= count; index += 1) {
    lines.push(`${prefix}-${String(index).padStart(6, '0')},Produit ${index},,PCE,5,0.18`);
  }
  return lines.join('\n');
}

export async function xlsxOf(rows: readonly (readonly unknown[])[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Produits');
  rows.forEach((row) => sheet.addRow([...row]));
  return Buffer.from(await workbook.xlsx.writeBuffer());
}

export async function seedUnit(context: TestContext): Promise<void> {
  await context.prisma.unit.create({ data: { code: 'PCE', name: 'Pièce' } });
}

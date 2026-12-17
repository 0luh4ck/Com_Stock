import { UnprocessableError } from '../shared/errors.js';

const FIELD_PATTERN = '("(?:[^"]|"")*"|[^,"\\r\\n]*)(,|\\r\\n|\\n|\\r|$)';

function unquote(raw: string): string {
  return raw.startsWith('"') ? raw.slice(1, -1).replaceAll('""', '"') : raw;
}

function isBlank(row: readonly string[]): boolean {
  return row.every((cell) => cell.trim() === '');
}

export function parseCsv(text: string): string[][] {
  const pattern = new RegExp(FIELD_PATTERN, 'y');
  const rows: string[][] = [];
  let row: string[] = [];
  while (pattern.lastIndex < text.length) {
    const match = pattern.exec(text);
    if (match === null) throw new UnprocessableError('Fichier CSV mal formé');
    row.push(unquote(match[1] ?? ''));
    if (match[2] === ',') continue;
    rows.push(row);
    row = [];
  }
  if (text.endsWith(',')) rows.push([...row, '']);
  return rows.filter((cells) => !isBlank(cells));
}

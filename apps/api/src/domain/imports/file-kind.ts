import { UnprocessableError } from '../shared/errors.js';

export type ImportKind = 'csv' | 'xlsx';

const ZIP_SIGNATURE = [0x50, 0x4b, 0x03, 0x04];

function extensionOf(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot < 0 ? '' : filename.slice(dot + 1).toLowerCase();
}

function isZip(bytes: Uint8Array): boolean {
  return ZIP_SIGNATURE.every((value, index) => bytes[index] === value);
}

export function decodeCsv(bytes: Uint8Array): string {
  if (bytes.includes(0)) throw new UnprocessableError('Le contenu du fichier n’est pas du texte');
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: false })
      .decode(bytes)
      .replace(/^\uFEFF/, '');
  } catch {
    throw new UnprocessableError('Le fichier CSV doit être encodé en UTF-8');
  }
}

export function detectImportKind(filename: string, bytes: Uint8Array): ImportKind {
  const extension = extensionOf(filename);
  if (extension !== 'csv' && extension !== 'xlsx') {
    throw new UnprocessableError('Seuls les fichiers .csv et .xlsx sont acceptés');
  }
  if (bytes.length === 0) throw new UnprocessableError('Le fichier est vide');
  if ((extension === 'xlsx') !== isZip(bytes)) {
    throw new UnprocessableError('Le contenu du fichier ne correspond pas à son extension');
  }
  return extension;
}

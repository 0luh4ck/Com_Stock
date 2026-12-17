import { expect, it } from 'vitest';
import { decodeCsv, detectImportKind } from '../../../../src/domain/imports/file-kind.js';

const ZIP = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2]);
const TEXT = new TextEncoder().encode('sku,name\nA,B');

it('reconnaît un CSV texte et un classeur zip selon l’extension et la signature', () => {
  expect(detectImportKind('Données.CSV', TEXT)).toBe('csv');
  expect(detectImportKind('a.xlsx', ZIP)).toBe('xlsx');
});

it('refuse une extension absente, inconnue, falsifiée ou un fichier vide', () => {
  expect(() => detectImportKind('a', TEXT)).toThrow('.csv et .xlsx');
  expect(() => detectImportKind('a.xls', ZIP)).toThrow('.csv et .xlsx');
  expect(() => detectImportKind('a.csv', ZIP)).toThrow('ne correspond pas');
  expect(() => detectImportKind('a.xlsx', TEXT)).toThrow('ne correspond pas');
  expect(() => detectImportKind('a.csv', new Uint8Array())).toThrow('vide');
});

it('décode l’UTF-8 en retirant le BOM et refuse NUL ou octets invalides', () => {
  expect(decodeCsv(new TextEncoder().encode('\uFEFFété'))).toBe('été');
  expect(() => decodeCsv(new Uint8Array([97, 0]))).toThrow('pas du texte');
  expect(() => decodeCsv(new Uint8Array([0xc3, 0x28]))).toThrow('UTF-8');
});

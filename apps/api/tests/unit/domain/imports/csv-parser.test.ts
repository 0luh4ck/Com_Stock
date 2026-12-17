import { expect, it } from 'vitest';
import { parseCsv } from '../../../../src/domain/imports/csv-parser.js';

it('découpe lignes et champs, gère CRLF, guillemets doublés et saut de ligne interne', () => {
  expect(parseCsv('a,b\r\n"x,""y""","l1\nl2"\r\n')).toEqual([
    ['a', 'b'],
    ['x,"y"', 'l1\nl2'],
  ]);
});

it('conserve les champs vides y compris en fin de ligne et de fichier', () => {
  expect(parseCsv('a,,c\n,x,')).toEqual([
    ['a', '', 'c'],
    ['', 'x', ''],
  ]);
  expect(parseCsv('a,')).toEqual([['a', '']]);
});

it('ignore les lignes vides, accepte Unicode et très longs champs', () => {
  const long = 'é'.repeat(100_000);
  expect(parseCsv(`\n\nnom\n${long}\n\n`)).toEqual([['nom'], [long]]);
  expect(parseCsv('')).toEqual([]);
});

it('refuse un guillemet non fermé ou au milieu d’un champ', () => {
  expect(() => parseCsv('a,"b\nc')).toThrow('CSV mal formé');
  expect(() => parseCsv('a,x"y"\n')).toThrow('CSV mal formé');
});

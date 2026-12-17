import { expect, it } from 'vitest';
import { formatCell } from '@/lib/cell-format';

it('traduit une valeur par son libellé et garde la valeur inconnue', () => {
  const labels = { OPEN: 'Ouverte' };
  expect(formatCell('OPEN', { labels })).toBe('Ouverte');
  expect(formatCell('AUTRE', { labels })).toBe('AUTRE');
});

it('affiche un tiret pour null, Oui ou Non pour un booléen, la taille d’une liste', () => {
  expect(formatCell(null, {})).toBe('—');
  expect(formatCell(true, {})).toBe('Oui');
  expect(formatCell(false, {})).toBe('Non');
  expect(formatCell([1, 2, 3], {})).toBe('3');
});

it('formate une quantité à la française et une date vide', () => {
  expect(formatCell('1234.5', { kind: 'quantity' })).toMatch(/^1\s234,5$/);
  expect(formatCell(null, { kind: 'datetime' })).toBe('—');
});

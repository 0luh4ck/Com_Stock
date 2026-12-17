import { expect, it } from 'vitest';
import { createWedgeDetector } from '@/features/scan/hooks/wedge-detector';

function type(text: string, start: number, gap: number, enter = true) {
  const detector = createWedgeDetector();
  let time = start;
  for (const key of text) {
    detector.push(key, time);
    time += gap;
  }
  return enter ? detector.push('Enter', time) : null;
}

it('reconnaît une frappe rapide terminée par Entrée', () => {
  expect(type('3760000000017', 1000, 10)).toBe('3760000000017');
});

it('ignore une saisie humaine lente', () => {
  expect(type('3760000000017', 1000, 300)).toBeNull();
});

it('ignore une suite trop courte et une validation sans caractère', () => {
  expect(type('12', 1000, 10)).toBeNull();
  expect(createWedgeDetector().push('Enter', 5)).toBeNull();
});

it('repart de zéro après une pause et ne mémorise pas le code précédent', () => {
  const detector = createWedgeDetector();
  'ABCDE'.split('').forEach((key, index) => detector.push(key, 100 + index * 5));
  expect(detector.push('Enter', 130)).toBe('ABCDE');
  expect(detector.push('Enter', 140)).toBeNull();
});

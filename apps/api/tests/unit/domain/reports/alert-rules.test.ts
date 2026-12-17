import { expect, it } from 'vitest';
import { decideAlert, effectiveThreshold } from '../../../../src/domain/alerts/alert-rules.js';
import { ExactDecimal } from '../../../../src/domain/shared/decimal.js';

const d = (value: string) => new ExactDecimal(value);

it('ouvre une alerte sous le seuil quand aucune n’est ouverte', () => {
  expect(decideAlert(d('4'), d('5'), false)).toBe('OPEN');
});

it('n’ouvre rien à égalité du seuil ni quand une alerte est déjà ouverte', () => {
  expect(decideAlert(d('5'), d('5'), false)).toBe('NONE');
  expect(decideAlert(d('1'), d('5'), true)).toBe('NONE');
});

it('résout une alerte ouverte dès que la quantité atteint le seuil', () => {
  expect(decideAlert(d('5'), d('5'), true)).toBe('RESOLVE');
  expect(decideAlert(d('9'), d('5'), true)).toBe('RESOLVE');
});

it('ignore un seuil nul, même pour un stock vide', () => {
  expect(decideAlert(d('0'), d('0'), false)).toBe('NONE');
});

it('le seuil de l’emplacement l’emporte sur le minimum du produit', () => {
  expect(effectiveThreshold(d('2'), d('9')).toString()).toBe('2');
  expect(effectiveThreshold(null, d('9')).toString()).toBe('9');
  expect(effectiveThreshold(d('0'), d('9')).toString()).toBe('0');
});

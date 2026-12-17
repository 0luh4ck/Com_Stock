import { expect, it } from 'vitest';
import { ExactDecimal } from '../../../src/domain/shared/decimal.js';
import { pumpAverageCost, pumpIssue, pumpReceive } from '../../../src/domain/valuation/pump.js';

const decimal = (value: string) => new ExactDecimal(value);
const empty = { quantity: decimal('0'), value: decimal('0') };

it('calcule le coût moyen pondéré à chaque entrée', () => {
  const first = pumpReceive(empty, decimal('10'), decimal('100'));
  const second = pumpReceive(first, decimal('10'), decimal('200'));
  expect(second.quantity.toString()).toBe('20');
  expect(second.value.toString()).toBe('3000');
  expect(pumpAverageCost(second).toString()).toBe('150');
});

it('valorise une sortie au coût moyen courant', () => {
  const state = pumpReceive(
    pumpReceive(empty, decimal('10'), decimal('100')),
    decimal('10'),
    decimal('200'),
  );
  const result = pumpIssue(state, decimal('5'));
  expect(result.value.toString()).toBe('750');
  expect(result.state.quantity.toString()).toBe('15');
  expect(result.state.value.toString()).toBe('2250');
});

it('vide exactement la valeur à la dernière sortie, sans résidu d’arrondi', () => {
  const state = pumpReceive(empty, decimal('3'), decimal('3.3333'));
  const first = pumpIssue(state, decimal('1'));
  const second = pumpIssue(first.state, decimal('2'));
  expect(second.state.quantity.toString()).toBe('0');
  expect(second.state.value.toString()).toBe('0');
  expect(first.value.plus(second.value).toString()).toBe('9.9999');
});

it('renvoie un coût moyen nul sans stock', () => {
  expect(pumpAverageCost(empty).toString()).toBe('0');
});

it('conserve la précision sur de grands volumes puis arrondit à 4 décimales', () => {
  const state = pumpReceive(empty, decimal('999999999999999.999'), decimal('99999999999999.9999'));
  expect(state.value.toString()).toBe('99999999999999999800000000000');
  expect(state.quantity.toString()).toBe('999999999999999.999');
});

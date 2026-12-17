import { expect, it } from 'vitest';
import { fifoConsume } from '../../../src/domain/valuation/fifo.js';
import { ExactDecimal } from '../../../src/domain/shared/decimal.js';

const decimal = (value: string) => new ExactDecimal(value);
const layers = [
  { id: 'a', remaining: decimal('5'), unitCost: decimal('100') },
  { id: 'b', remaining: decimal('5'), unitCost: decimal('200') },
];

it('consomme d’abord la couche la plus ancienne', () => {
  const result = fifoConsume(layers, decimal('3'));
  expect(result.value.toString()).toBe('300');
  expect(result.consumed).toHaveLength(1);
  expect(result.consumed[0]?.remaining.toString()).toBe('2');
});

it('enchaîne les couches quand la plus ancienne est épuisée', () => {
  const result = fifoConsume(layers, decimal('7'));
  expect(result.value.toString()).toBe('900');
  expect(result.consumed.map((layer) => layer.remaining.toString())).toEqual(['0', '3']);
  expect(result.uncovered.toString()).toBe('0');
});

it('signale la quantité non couverte par les couches', () => {
  const result = fifoConsume(layers, decimal('12'));
  expect(result.uncovered.toString()).toBe('2');
  expect(result.value.toString()).toBe('1500');
});

it('ne consomme rien pour une quantité nulle', () => {
  const result = fifoConsume(layers, decimal('0'));
  expect(result.consumed).toHaveLength(0);
  expect(result.value.toString()).toBe('0');
});

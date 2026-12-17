import { expect, it } from 'vitest';
import {
  InvalidConversionFactorError,
  toBaseQuantity,
} from '../../../src/domain/catalog/unit-conversion.js';

it('convertit un conditionnement en unité de base', () => {
  expect(toBaseQuantity('3', '24').toString()).toBe('72');
  expect(toBaseQuantity('0.5', '24').toString()).toBe('12');
});

it('évite les erreurs de virgule flottante', () => {
  expect(toBaseQuantity('0.1', '3').toString()).toBe('0.3');
});

it.each(['0', '-1', 'abc'])('refuse le facteur %s', (factor) => {
  expect(() => toBaseQuantity('1', factor)).toThrow();
});

it('refuse un facteur nul avec une erreur de domaine typée', () => {
  expect(() => toBaseQuantity('1', 0)).toThrow(InvalidConversionFactorError);
});

it('accepte une quantité nulle', () => {
  expect(toBaseQuantity('0', '24').toString()).toBe('0');
});

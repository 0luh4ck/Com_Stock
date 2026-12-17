import { expect, it } from 'vitest';
import { findBomViolation, type BomGraph } from '../../../src/domain/catalog/bom-rules.js';

function chain(length: number): BomGraph {
  const graph = new Map<string, readonly string[]>();
  for (let index = 0; index < length; index += 1) graph.set(`n${index}`, [`n${index + 1}`]);
  return graph;
}

it('accepte une nomenclature sans cycle', () => {
  expect(findBomViolation('K', ['A', 'B'], new Map())).toBeNull();
});

it('détecte l’auto-référence et les doublons', () => {
  expect(findBomViolation('K', ['K'], new Map())).toBe('SELF_REFERENCE');
  expect(findBomViolation('K', ['A', 'A'], new Map())).toBe('DUPLICATE_COMPONENT');
});

it('détecte un cycle indirect', () => {
  const graph: BomGraph = new Map([
    ['A', ['B']],
    ['B', ['K']],
  ]);
  expect(findBomViolation('K', ['A'], graph)).toBe('CYCLE');
});

it('détecte un cycle qui ne passe pas par le kit', () => {
  const graph: BomGraph = new Map([
    ['A', ['B']],
    ['B', ['A']],
  ]);
  expect(findBomViolation('K', ['A'], graph)).toBe('CYCLE');
});

it('accepte la profondeur maximale de 5 et refuse la suivante', () => {
  expect(findBomViolation('K', ['n0'], chain(4))).toBeNull();
  expect(findBomViolation('K', ['n0'], chain(5))).toBe('TOO_DEEP');
});

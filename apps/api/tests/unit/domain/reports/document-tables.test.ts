import { expect, it } from 'vitest';
import { neutralizeCell } from '../../../../src/domain/documents/neutralize-cell.js';
import { buildMovementNote } from '../../../../src/domain/documents/movement-notes.js';
import { buildValuationStatement } from '../../../../src/domain/documents/report-tables.js';

const line = {
  sku: 'A',
  name: 'Alpha',
  locationCode: 'B1',
  quantity: '2.5',
  unitCost: '10',
  value: '25',
  partyName: 'Fournisseur',
};

it('neutralise les préfixes de formule et laisse les autres textes intacts', () => {
  for (const prefix of ['=', '+', '-', '@', '\t', '\r']) {
    expect(neutralizeCell(`${prefix}x`)).toBe(`'${prefix}x`);
  }
  expect(neutralizeCell('Alpha')).toBe('Alpha');
  expect(neutralizeCell('')).toBe('');
  expect(neutralizeCell('-3.5')).toBe('-3.5');
  expect(neutralizeCell('-3,5+A1')).toBe("'-3,5+A1");
});

it('construit un bon avec tiers, lignes et quantité totale exacte', () => {
  const note = buildMovementNote('RECEIPT', 'G1', [line, { ...line, quantity: '0.1' }]);
  expect(note.title).toBe('Bon de réception');
  expect(note.subtitle).toContain('Fournisseur');
  expect(note.rows).toHaveLength(2);
  expect(note.footer).toContain('quantité totale 2.6');
});

it('calcule le coût moyen et gère une quantité nulle sans division par zéro', () => {
  const lines = [
    { sku: 'A', name: 'A', quantity: '3', value: '10' },
    { sku: 'B', name: 'B', quantity: '0', value: '0' },
  ];
  const table = buildValuationStatement(lines, 'PUMP', '2026-01-01');
  expect(table.rows[0]?.[3]).toBe('3.3333');
  expect(table.rows[1]?.[3]).toBe('0');
  expect(table.footer).toContain('valeur totale 10');
});

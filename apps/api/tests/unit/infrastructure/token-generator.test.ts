import { expect, it } from 'vitest';
import { createTokenGenerator } from '../../../src/infrastructure/security/token-generator.js';

const generator = createTokenGenerator('un-secret-de-test-assez-long-pour-hmac-1234');

it('produit des jetons uniques et assez longs', () => {
  const tokens = new Set(Array.from({ length: 50 }, () => generator.generate().raw));
  expect(tokens.size).toBe(50);
  expect([...tokens].every((raw) => raw.length >= 43)).toBe(true);
});

it('stocke une empreinte déterministe différente du jeton', () => {
  const { raw, hash } = generator.generate();
  expect(hash).toBe(generator.hash(raw));
  expect(hash).not.toBe(raw);
  expect(generator.hash('autre')).not.toBe(hash);
});

it('dépend du secret pour l empreinte', () => {
  const other = createTokenGenerator('un-autre-secret-de-test-assez-long-5678');
  expect(other.hash('jeton')).not.toBe(generator.hash('jeton'));
});

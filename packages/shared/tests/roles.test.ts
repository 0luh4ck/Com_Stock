import { describe, expect, it } from 'vitest';
import { ROLES } from '../src/access/roles.js';

describe('ROLES', () => {
  it('declare les quatre rôles techniques imposés', () => {
    expect(ROLES).toEqual(['ADMIN', 'MANAGER', 'STOREKEEPER', 'AUDITOR']);
  });

  it('ne contient aucun doublon', () => {
    expect(new Set(ROLES).size).toBe(ROLES.length);
  });
});

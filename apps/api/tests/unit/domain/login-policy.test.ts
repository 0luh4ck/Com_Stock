import { expect, it } from 'vitest';
import {
  CLEAN_LOGIN_STATE,
  isLocked,
  stateAfterFailure,
  type LockoutConfig,
} from '../../../src/domain/auth/login-policy.js';

const config: LockoutConfig = { maxFailures: 5, lockMinutes: 15 };
const now = new Date('2026-01-01T10:00:00Z');

it('incrémente le compteur sans bloquer avant le seuil', () => {
  const state = stateAfterFailure({ failedLoginCount: 3, lockedUntil: null }, now, config);
  expect(state).toEqual({ failedLoginCount: 4, lockedUntil: null });
});

it('bloque 15 minutes au cinquième échec', () => {
  const state = stateAfterFailure({ failedLoginCount: 4, lockedUntil: null }, now, config);
  expect(state.failedLoginCount).toBe(5);
  expect(state.lockedUntil?.toISOString()).toBe('2026-01-01T10:15:00.000Z');
});

it('repart de zéro quand un blocage précédent est expiré', () => {
  const expired = { failedLoginCount: 5, lockedUntil: new Date('2026-01-01T09:00:00Z') };
  expect(stateAfterFailure(expired, now, config)).toEqual({
    failedLoginCount: 1,
    lockedUntil: null,
  });
});

it('considère le compte verrouillé jusqu à la date exclue', () => {
  const state = { failedLoginCount: 5, lockedUntil: new Date('2026-01-01T10:15:00Z') };
  expect(isLocked(state, new Date('2026-01-01T10:14:59Z'))).toBe(true);
  expect(isLocked(state, new Date('2026-01-01T10:15:00Z'))).toBe(false);
  expect(isLocked(CLEAN_LOGIN_STATE, now)).toBe(false);
});

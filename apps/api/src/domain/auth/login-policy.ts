export interface LockoutConfig {
  readonly maxFailures: number;
  readonly lockMinutes: number;
}

export interface LoginState {
  readonly failedLoginCount: number;
  readonly lockedUntil: Date | null;
}

export const CLEAN_LOGIN_STATE: LoginState = { failedLoginCount: 0, lockedUntil: null };

export function isLocked(state: LoginState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil.getTime() > now.getTime();
}

export function stateAfterFailure(state: LoginState, now: Date, config: LockoutConfig): LoginState {
  const previousCount =
    state.lockedUntil !== null && !isLocked(state, now) ? 0 : state.failedLoginCount;
  const failedLoginCount = previousCount + 1;
  if (failedLoginCount < config.maxFailures) return { failedLoginCount, lockedUntil: null };
  const lockedUntil = new Date(now.getTime() + config.lockMinutes * 60_000);
  return { failedLoginCount, lockedUntil };
}

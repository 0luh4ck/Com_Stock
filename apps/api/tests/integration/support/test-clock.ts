import type { Clock } from '../../../src/domain/shared/clock.js';

export interface TestClock extends Clock {
  advanceMinutes(minutes: number): void;
}

export function createTestClock(): TestClock {
  let current = Date.now();
  return {
    now: () => new Date(current),
    advanceMinutes: (minutes) => {
      current += minutes * 60_000;
    },
  };
}

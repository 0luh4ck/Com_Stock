import type { Clock } from '../../domain/shared/clock.js';

export const systemClock: Clock = { now: () => new Date() };

import { UnprocessableError } from '../shared/errors.js';

const FUTURE_TOLERANCE_MILLISECONDS = 5 * 60 * 1000;

export function resolveOccurredAt(requested: string | undefined, now: Date): Date {
  if (requested === undefined) return now;
  const date = new Date(requested);
  if (date.getTime() - now.getTime() > FUTURE_TOLERANCE_MILLISECONDS) {
    throw new UnprocessableError('La date du mouvement est dans le futur');
  }
  return date;
}

export function periodOf(date: Date): { readonly year: number; readonly month: number } {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

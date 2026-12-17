import { z } from 'zod';

const stateSchema = z.object({ from: z.string().startsWith('/') });

export function redirectTarget(state: unknown): string {
  const parsed = stateSchema.safeParse(state);
  return parsed.success ? parsed.data.from : '/';
}

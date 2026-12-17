import { z } from 'zod';
import type { Json } from '../../domain/shared/json.js';

const jsonSchema: z.ZodType<Json> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonSchema),
    z.record(z.string(), jsonSchema),
  ]),
);

export function parseJson(value: unknown): Json {
  return jsonSchema.parse(value);
}

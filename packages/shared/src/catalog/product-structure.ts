import { z } from 'zod';
import { quantityStringSchema, rateStringSchema } from '../common/decimals.js';

export const setProductUnitsSchema = z.strictObject({
  units: z
    .array(
      z.strictObject({
        unitId: z.uuid(),
        factor: rateStringSchema.refine((value) => Number(value) > 0, {
          error: 'Le facteur doit être strictement positif',
        }),
      }),
    )
    .max(20),
});
export const setComponentsSchema = z.strictObject({
  components: z
    .array(
      z.strictObject({
        componentId: z.uuid(),
        quantity: quantityStringSchema.refine((value) => Number(value) > 0, {
          error: 'La quantité doit être strictement positive',
        }),
      }),
    )
    .max(100),
});

export type SetProductUnits = z.infer<typeof setProductUnitsSchema>;
export type SetComponents = z.infer<typeof setComponentsSchema>;

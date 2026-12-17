import { amountStringSchema, quantityStringSchema } from '@stock/shared';
import { z } from 'zod';
import type { MovementKind } from './movements-api';

const baseSchema = z.object({
  productId: z.uuid(),
  locationId: z.uuid(),
  quantity: quantityStringSchema.refine((value) => Number(value) > 0),
  unitCost: amountStringSchema.or(z.literal('')),
});

export type MovementFields = z.infer<typeof baseSchema>;

export function movementFormSchema(kind: MovementKind) {
  return kind === 'receipts' ? baseSchema.extend({ unitCost: amountStringSchema }) : baseSchema;
}

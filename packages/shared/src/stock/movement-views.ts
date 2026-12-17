import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

export const MOVEMENT_TYPES = [
  'IN',
  'OUT',
  'TRANSFER_OUT',
  'TRANSFER_IN',
  'RETURN_SUPPLIER',
  'RETURN_CUSTOMER',
  'ADJUSTMENT_IN',
  'ADJUSTMENT_OUT',
] as const;

export const movementTypeSchema = z.enum(MOVEMENT_TYPES);

export const movementSchema = z.object({
  id: z.uuid(),
  type: movementTypeSchema,
  productId: z.uuid(),
  locationId: z.uuid(),
  quantity: z.string(),
  unitCost: z.string().nullable(),
  currencyCode: z.string(),
  exchangeRate: z.string(),
  value: z.string(),
  occurredAt: z.iso.datetime(),
  groupReference: z.string().nullable(),
  reference: z.string().nullable(),
  note: z.string().nullable(),
  partyId: z.uuid().nullable(),
  createdById: z.uuid(),
});

export const movementResultSchema = z.object({
  groupReference: z.string(),
  movements: z.array(movementSchema),
});

export const movementListQuerySchema = z.strictObject({
  ...paginationShape,
  productId: z.uuid().optional(),
  locationId: z.uuid().optional(),
  type: movementTypeSchema.optional(),
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
});

export const stockLevelSchema = z.object({
  productId: z.uuid(),
  locationId: z.uuid(),
  quantity: z.string(),
  minThreshold: z.string().nullable(),
});

export const stockLevelListQuerySchema = z.strictObject({
  ...paginationShape,
  productId: z.uuid().optional(),
  locationId: z.uuid().optional(),
});

export type MovementType = z.infer<typeof movementTypeSchema>;
export type Movement = z.infer<typeof movementSchema>;
export type MovementResult = z.infer<typeof movementResultSchema>;
export type MovementListQuery = z.infer<typeof movementListQuerySchema>;
export type StockLevel = z.infer<typeof stockLevelSchema>;
export type StockLevelListQuery = z.infer<typeof stockLevelListQuerySchema>;

import { z } from 'zod';
import { quantityStringSchema } from '../common/decimals.js';
import { paginationShape } from '../common/pagination.js';
import { movementSchema } from '../stock/movement-views.js';

export const inventoryStatusSchema = z.enum(['DRAFT', 'COUNTING', 'VALIDATED']);

export const inventorySchema = z.object({
  id: z.uuid(),
  number: z.string(),
  warehouseId: z.uuid(),
  locationId: z.uuid().nullable(),
  status: inventoryStatusSchema,
  createdById: z.uuid(),
  validatedById: z.uuid().nullable(),
  startedAt: z.iso.datetime().nullable(),
  validatedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

export const inventoryLineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  locationId: z.uuid(),
  theoreticalQuantity: z.string(),
  countedQuantity: z.string().nullable(),
  varianceQuantity: z.string().nullable(),
});

export const createInventorySchema = z.strictObject({
  warehouseId: z.uuid(),
  locationId: z.uuid().nullable().default(null),
});

export const recordCountsSchema = z.strictObject({
  counts: z
    .array(
      z.strictObject({
        productId: z.uuid(),
        locationId: z.uuid(),
        quantity: quantityStringSchema,
      }),
    )
    .min(1)
    .max(500),
});

export const inventoryValidationSchema = z.object({
  inventory: inventorySchema,
  movements: z.array(movementSchema),
});

export const inventoryListQuerySchema = z.strictObject({
  ...paginationShape,
  status: inventoryStatusSchema.optional(),
  warehouseId: z.uuid().optional(),
});

export const inventoryLineListQuerySchema = z.strictObject({ ...paginationShape });

export type InventoryStatus = z.infer<typeof inventoryStatusSchema>;
export type Inventory = z.infer<typeof inventorySchema>;
export type InventoryLine = z.infer<typeof inventoryLineSchema>;
export type CreateInventory = z.infer<typeof createInventorySchema>;
export type RecordCounts = z.infer<typeof recordCountsSchema>;
export type InventoryValidation = z.infer<typeof inventoryValidationSchema>;
export type InventoryListQuery = z.infer<typeof inventoryListQuerySchema>;
export type InventoryLineListQuery = z.infer<typeof inventoryLineListQuerySchema>;

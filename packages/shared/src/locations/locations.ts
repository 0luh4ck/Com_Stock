import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

const codeSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/);
const nameSchema = z.string().trim().min(1).max(160);
export const locationTypeSchema = z.enum(['ZONE', 'AISLE', 'BIN']);

export const warehouseSchema = z.object({ id: z.uuid(), code: z.string(), name: z.string() });
export const createWarehouseSchema = z.strictObject({ code: codeSchema, name: nameSchema });
export const updateWarehouseSchema = z.strictObject({ name: nameSchema });
export const warehouseListQuerySchema = z.strictObject({ ...paginationShape });

export const locationSchema = z.object({
  id: z.uuid(),
  warehouseId: z.uuid(),
  parentId: z.uuid().nullable(),
  type: locationTypeSchema,
  code: z.string(),
  name: z.string(),
});
export const createLocationSchema = z.strictObject({
  warehouseId: z.uuid(),
  parentId: z.uuid().nullable().default(null),
  type: locationTypeSchema,
  code: codeSchema,
  name: nameSchema,
});
export const updateLocationSchema = z.strictObject({ name: nameSchema });
export const locationListQuerySchema = z.strictObject({
  ...paginationShape,
  warehouseId: z.uuid().optional(),
  parentId: z.uuid().optional(),
  type: locationTypeSchema.optional(),
  q: z.string().trim().min(1).max(100).optional(),
});

export type LocationType = z.infer<typeof locationTypeSchema>;
export type Warehouse = z.infer<typeof warehouseSchema>;
export type CreateWarehouse = z.infer<typeof createWarehouseSchema>;
export type UpdateWarehouse = z.infer<typeof updateWarehouseSchema>;
export type WarehouseListQuery = z.infer<typeof warehouseListQuerySchema>;
export type Location = z.infer<typeof locationSchema>;
export type CreateLocation = z.infer<typeof createLocationSchema>;
export type UpdateLocation = z.infer<typeof updateLocationSchema>;
export type LocationListQuery = z.infer<typeof locationListQuerySchema>;

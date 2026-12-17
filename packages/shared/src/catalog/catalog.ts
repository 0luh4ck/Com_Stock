import { z } from 'zod';
import { quantityStringSchema, vatRateSchema } from '../common/decimals.js';
import { paginationShape, sortOrderSchema } from '../common/pagination.js';

const codeSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._\-/]*$/, 'Caractères autorisés : lettres, chiffres, . _ - /');
const nameSchema = z.string().trim().min(1).max(160);
const searchSchema = z.string().trim().min(1).max(100);

export const unitSchema = z.object({ id: z.uuid(), code: z.string(), name: z.string() });
export const createUnitSchema = z.strictObject({
  code: codeSchema.transform((value) => value.toUpperCase()),
  name: nameSchema,
});
export const updateUnitSchema = z.strictObject({ name: nameSchema });
export const unitListQuerySchema = z.strictObject({
  ...paginationShape,
  q: searchSchema.optional(),
});

export const productSchema = z.object({
  id: z.uuid(),
  sku: z.string(),
  name: z.string(),
  barcode: z.string().nullable(),
  baseUnitId: z.uuid(),
  isKit: z.boolean(),
  minStock: z.string(),
  vatRate: z.string(),
});
export const productUnitViewSchema = z.object({
  unitId: z.uuid(),
  code: z.string(),
  factor: z.string(),
});
export const bomComponentViewSchema = z.object({
  componentId: z.uuid(),
  sku: z.string(),
  name: z.string(),
  quantity: z.string(),
});
export const productDetailSchema = productSchema.extend({
  units: z.array(productUnitViewSchema),
  components: z.array(bomComponentViewSchema),
});
export const createProductSchema = z.strictObject({
  sku: codeSchema,
  name: nameSchema,
  barcode: z.string().trim().min(1).max(64).nullable().default(null),
  baseUnitId: z.uuid(),
  isKit: z.boolean().default(false),
  minStock: quantityStringSchema.default('0'),
  vatRate: vatRateSchema.default('0'),
});
export const updateProductSchema = z
  .strictObject({
    name: nameSchema,
    barcode: z.string().trim().min(1).max(64).nullable(),
    minStock: quantityStringSchema,
    vatRate: vatRateSchema,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: 'Aucun champ à modifier' });
export const productListQuerySchema = z.strictObject({
  ...paginationShape,
  q: searchSchema.optional(),
  isKit: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['sku', 'name']).default('sku'),
  order: sortOrderSchema,
});
export type Unit = z.infer<typeof unitSchema>;
export type CreateUnit = z.infer<typeof createUnitSchema>;
export type UpdateUnit = z.infer<typeof updateUnitSchema>;
export type UnitListQuery = z.infer<typeof unitListQuerySchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductDetail = z.infer<typeof productDetailSchema>;
export type CreateProduct = z.infer<typeof createProductSchema>;
export type UpdateProduct = z.infer<typeof updateProductSchema>;
export type ProductListQuery = z.infer<typeof productListQuerySchema>;

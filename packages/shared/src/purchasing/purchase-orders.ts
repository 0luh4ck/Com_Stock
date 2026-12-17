import { z } from 'zod';
import { amountStringSchema, quantityStringSchema } from '../common/decimals.js';
import { paginationShape } from '../common/pagination.js';
import { movementSchema } from '../stock/movement-views.js';

export const purchaseOrderStatusSchema = z.enum([
  'DRAFT',
  'ORDERED',
  'PARTIAL',
  'RECEIVED',
  'CANCELLED',
]);

const positiveQuantity = quantityStringSchema.refine((value) => Number(value) > 0, {
  error: 'La quantité doit être strictement positive',
});

export const purchaseOrderLineSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  quantityOrdered: z.string(),
  quantityReceived: z.string(),
  unitCost: z.string(),
});

export const purchaseOrderSchema = z.object({
  id: z.uuid(),
  number: z.string(),
  supplierId: z.uuid(),
  currencyCode: z.string(),
  status: purchaseOrderStatusSchema,
  orderedAt: z.iso.datetime().nullable(),
  expectedAt: z.iso.datetime().nullable(),
  createdById: z.uuid(),
  createdAt: z.iso.datetime(),
  lines: z.array(purchaseOrderLineSchema),
});

const orderedLineSchema = z.strictObject({
  productId: z.uuid(),
  quantity: positiveQuantity,
  unitCost: amountStringSchema,
});

export const createPurchaseOrderSchema = z.strictObject({
  supplierId: z.uuid(),
  currencyCode: z
    .string()
    .regex(/^[A-Z]{3}$/)
    .optional(),
  expectedAt: z.iso.datetime().nullable().default(null),
  lines: z.array(orderedLineSchema).min(1).max(200),
});

export const updatePurchaseOrderSchema = z
  .strictObject({
    expectedAt: z.iso.datetime().nullable(),
    lines: z.array(orderedLineSchema).min(1).max(200),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: 'Aucun champ à modifier' });

export const receivePurchaseOrderSchema = z.strictObject({
  occurredAt: z.iso.datetime().optional(),
  lines: z
    .array(z.strictObject({ lineId: z.uuid(), locationId: z.uuid(), quantity: positiveQuantity }))
    .min(1)
    .max(200),
});

export const receptionResultSchema = z.object({
  order: purchaseOrderSchema,
  movements: z.array(movementSchema),
});

export const purchaseOrderListQuerySchema = z.strictObject({
  ...paginationShape,
  status: purchaseOrderStatusSchema.optional(),
  supplierId: z.uuid().optional(),
});

export type PurchaseOrderStatus = z.infer<typeof purchaseOrderStatusSchema>;
export type PurchaseOrderLine = z.infer<typeof purchaseOrderLineSchema>;
export type PurchaseOrder = z.infer<typeof purchaseOrderSchema>;
export type CreatePurchaseOrder = z.infer<typeof createPurchaseOrderSchema>;
export type UpdatePurchaseOrder = z.infer<typeof updatePurchaseOrderSchema>;
export type ReceivePurchaseOrder = z.infer<typeof receivePurchaseOrderSchema>;
export type ReceptionResult = z.infer<typeof receptionResultSchema>;
export type PurchaseOrderListQuery = z.infer<typeof purchaseOrderListQuerySchema>;

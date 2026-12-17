import { z } from 'zod';
import { amountStringSchema, quantityStringSchema } from '../common/decimals.js';

const positiveQuantity = quantityStringSchema.refine((value) => Number(value) > 0, {
  error: 'La quantité doit être strictement positive',
});

const movementCommon = {
  quantity: positiveQuantity,
  occurredAt: z.iso.datetime().optional(),
  reference: z.string().trim().min(1).max(100).optional(),
  note: z.string().trim().min(1).max(500).optional(),
};

const placed = { productId: z.uuid(), locationId: z.uuid(), unitId: z.uuid().optional() };
const currency = z.string().regex(/^[A-Z]{3}$/);

export const receiptInputSchema = z.strictObject({
  ...placed,
  ...movementCommon,
  unitCost: amountStringSchema,
  currencyCode: currency.optional(),
  partyId: z.uuid().optional(),
});

export const issueInputSchema = z.strictObject({
  ...placed,
  ...movementCommon,
  partyId: z.uuid().optional(),
});

export const supplierReturnInputSchema = issueInputSchema.extend({ partyId: z.uuid() });

export const customerReturnInputSchema = z.strictObject({
  ...placed,
  ...movementCommon,
  partyId: z.uuid(),
  unitCost: amountStringSchema.optional(),
  currencyCode: currency.optional(),
});

export const transferInputSchema = z.strictObject({
  productId: z.uuid(),
  fromLocationId: z.uuid(),
  toLocationId: z.uuid(),
  unitId: z.uuid().optional(),
  ...movementCommon,
});

export const kitIssueInputSchema = z.strictObject({
  kitId: z.uuid(),
  locationId: z.uuid(),
  ...movementCommon,
});

export type ReceiptInput = z.infer<typeof receiptInputSchema>;
export type IssueInput = z.infer<typeof issueInputSchema>;
export type SupplierReturnInput = z.infer<typeof supplierReturnInputSchema>;
export type CustomerReturnInput = z.infer<typeof customerReturnInputSchema>;
export type TransferInput = z.infer<typeof transferInputSchema>;
export type KitIssueInput = z.infer<typeof kitIssueInputSchema>;

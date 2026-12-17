import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

export const alertStatusSchema = z.enum(['OPEN', 'RESOLVED']);

export const alertSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  locationId: z.uuid(),
  status: alertStatusSchema,
  threshold: z.string(),
  quantityAtOpen: z.string(),
  openedAt: z.iso.datetime(),
  resolvedAt: z.iso.datetime().nullable(),
});

export const alertListQuerySchema = z.strictObject({
  ...paginationShape,
  status: alertStatusSchema.optional(),
  productId: z.uuid().optional(),
});

export const alertEventSchema = z.object({
  type: z.enum(['ALERT_OPENED', 'ALERT_RESOLVED']),
  alert: alertSchema,
});

export type AlertStatus = z.infer<typeof alertStatusSchema>;
export type Alert = z.infer<typeof alertSchema>;
export type AlertListQuery = z.infer<typeof alertListQuerySchema>;
export type AlertEvent = z.infer<typeof alertEventSchema>;

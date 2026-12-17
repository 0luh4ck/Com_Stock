import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

const yearSchema = z.number().int().min(2000).max(2100);

export const periodSchema = z.object({
  year: z.number().int(),
  month: z.number().int(),
  status: z.enum(['OPEN', 'CLOSED']),
  closedAt: z.iso.datetime().nullable(),
  closedById: z.uuid().nullable(),
});

export const closePeriodSchema = z.strictObject({
  year: yearSchema,
  month: z.number().int().min(1).max(12),
});

export const closeYearSchema = z.strictObject({ year: yearSchema });

export const closedPeriodsSchema = z.object({ periods: z.array(periodSchema) });

export const periodListQuerySchema = z.strictObject({
  ...paginationShape,
  year: z.coerce.number().int().optional(),
});

export type Period = z.infer<typeof periodSchema>;
export type ClosePeriod = z.infer<typeof closePeriodSchema>;
export type CloseYear = z.infer<typeof closeYearSchema>;
export type PeriodListQuery = z.infer<typeof periodListQuerySchema>;

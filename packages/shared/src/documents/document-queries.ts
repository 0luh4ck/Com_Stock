import { z } from 'zod';

export const documentFormatSchema = z.enum(['pdf', 'xlsx']);
export const labelTypeSchema = z.enum(['CODE128', 'QR']);

export const documentQuerySchema = z.strictObject({
  format: documentFormatSchema.default('pdf'),
});

export const labelQuerySchema = z.strictObject({
  type: labelTypeSchema.default('CODE128'),
});

export const groupReferenceParamSchema = z.strictObject({
  groupReference: z.string().min(1).max(100),
});

export type DocumentFormat = z.infer<typeof documentFormatSchema>;
export type LabelType = z.infer<typeof labelTypeSchema>;
export type DocumentQuery = z.infer<typeof documentQuerySchema>;
export type LabelQuery = z.infer<typeof labelQuerySchema>;

import { z } from 'zod';

export const IMPORT_MAX_BYTES = 20 * 1024 * 1024;
export const IMPORT_MAX_ROWS = 100_000;
export const IMPORT_MAX_REPORTED_ERRORS = 100;
export const IMPORT_COLUMNS = ['sku', 'name', 'barcode', 'unit', 'minStock', 'vatRate'] as const;

export const importQuerySchema = z.strictObject({
  filename: z.string().trim().min(1).max(200),
});

export const importRowErrorSchema = z.object({
  row: z.number().int(),
  column: z.string(),
  message: z.string(),
});

export const importResultSchema = z.object({ imported: z.number().int() });

export type ImportQuery = z.infer<typeof importQuerySchema>;
export type ImportRowError = z.infer<typeof importRowErrorSchema>;
export type ImportResult = z.infer<typeof importResultSchema>;

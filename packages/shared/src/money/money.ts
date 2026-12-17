import { z } from 'zod';
import { rateStringSchema } from '../common/decimals.js';
import { paginationShape } from '../common/pagination.js';

const currencyCodeSchema = z.string().regex(/^[A-Z]{3}$/, 'Code devise sur 3 lettres majuscules');

export const currencySchema = z.object({
  code: z.string(),
  name: z.string(),
  decimals: z.number().int(),
  isReference: z.boolean(),
  isActive: z.boolean(),
});
export const createCurrencySchema = z.strictObject({
  code: currencyCodeSchema,
  name: z.string().trim().min(1).max(80),
  decimals: z.number().int().min(0).max(4),
});
export const updateCurrencySchema = z
  .strictObject({ name: z.string().trim().min(1).max(80), isActive: z.boolean() })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: 'Aucun champ à modifier' });

export const exchangeRateSchema = z.object({
  id: z.uuid(),
  currencyCode: z.string(),
  rate: z.string(),
  effectiveFrom: z.iso.datetime(),
});
export const createExchangeRateSchema = z.strictObject({
  currencyCode: currencyCodeSchema,
  rate: rateStringSchema.refine((value) => Number(value) > 0, {
    error: 'Le taux doit être positif',
  }),
  effectiveFrom: z.iso.datetime().optional(),
});
export const exchangeRateListQuerySchema = z.strictObject({
  ...paginationShape,
  currencyCode: currencyCodeSchema.optional(),
});
export const effectiveRateQuerySchema = z.strictObject({
  currencyCode: currencyCodeSchema,
  at: z.iso.datetime().optional(),
});

export const SETTING_KEYS = ['valuation.method', 'vat.rates', 'currency.reference'] as const;
export const settingKeySchema = z.enum(SETTING_KEYS);
export const settingSchema = z.object({ key: z.string(), value: z.string() });
export const settingKeyParamSchema = z.strictObject({ key: settingKeySchema });
export const updateSettingSchema = z.strictObject({ value: z.string().trim().min(1).max(200) });

export type Currency = z.infer<typeof currencySchema>;
export type CreateCurrency = z.infer<typeof createCurrencySchema>;
export type UpdateCurrency = z.infer<typeof updateCurrencySchema>;
export type ExchangeRate = z.infer<typeof exchangeRateSchema>;
export type CreateExchangeRate = z.infer<typeof createExchangeRateSchema>;
export type ExchangeRateListQuery = z.infer<typeof exchangeRateListQuerySchema>;
export type EffectiveRateQuery = z.infer<typeof effectiveRateQuerySchema>;
export type Setting = z.infer<typeof settingSchema>;
export type SettingKey = z.infer<typeof settingKeySchema>;

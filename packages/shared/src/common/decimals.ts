import { z } from 'zod';

export const quantityStringSchema = z.string().regex(/^\d{1,15}(\.\d{1,3})?$/, 'Quantité invalide');

export const amountStringSchema = z.string().regex(/^\d{1,14}(\.\d{1,4})?$/, 'Montant invalide');

export const rateStringSchema = z.string().regex(/^\d{1,10}(\.\d{1,8})?$/, 'Taux invalide');

export const vatRateSchema = rateStringSchema.refine((value) => Number(value) <= 1, {
  error: 'La TVA est une fraction entre 0 et 1',
});

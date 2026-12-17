import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

const codeSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/);
const nameSchema = z.string().trim().min(1).max(160);
const currencyCodeSchema = z.string().regex(/^[A-Z]{3}$/);
const partyTypeSchema = z.enum(['SUPPLIER', 'CUSTOMER']);
const contactSchema = z.string().trim().min(1).max(160).nullable();

export const partySchema = z.object({
  id: z.uuid(),
  type: partyTypeSchema,
  code: z.string(),
  name: z.string(),
  currencyCode: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
});
export const createPartySchema = z.strictObject({
  type: partyTypeSchema,
  code: codeSchema,
  name: nameSchema,
  currencyCode: currencyCodeSchema.nullable().default(null),
  email: z.email().max(254).nullable().default(null),
  phone: contactSchema.default(null),
});
export const updatePartySchema = z
  .strictObject({
    name: nameSchema,
    currencyCode: currencyCodeSchema.nullable(),
    email: z.email().max(254).nullable(),
    phone: contactSchema,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: 'Aucun champ à modifier' });
export const partyListQuerySchema = z.strictObject({
  ...paginationShape,
  type: partyTypeSchema.optional(),
  q: z.string().trim().min(1).max(100).optional(),
});

export type Party = z.infer<typeof partySchema>;
export type CreateParty = z.infer<typeof createPartySchema>;
export type UpdateParty = z.infer<typeof updatePartySchema>;
export type PartyListQuery = z.infer<typeof partyListQuerySchema>;

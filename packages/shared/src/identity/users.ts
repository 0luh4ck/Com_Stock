import { z } from 'zod';
import { emailSchema, passwordSchema } from './auth.js';
import { paginationShape, sortOrderSchema } from '../common/pagination.js';
import { ROLES } from '../access/roles.js';

export const idParamSchema = z.strictObject({ id: z.uuid() });

export const createUserBodySchema = z.strictObject({
  email: emailSchema,
  displayName: z.string().trim().min(1).max(120),
  role: z.enum(ROLES),
  password: passwordSchema,
});

export const updateUserBodySchema = z
  .strictObject({
    displayName: z.string().trim().min(1).max(120),
    role: z.enum(ROLES),
    isActive: z.boolean(),
    password: passwordSchema,
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { error: 'Aucun champ à modifier' });

export const userListQuerySchema = z.strictObject({
  ...paginationShape,
  sortBy: z.enum(['createdAt', 'email', 'displayName']).default('createdAt'),
  order: sortOrderSchema,
  role: z.enum(ROLES).optional(),
});

export type CreateUserBody = z.infer<typeof createUserBodySchema>;
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>;
export type UserListQuery = z.infer<typeof userListQuerySchema>;

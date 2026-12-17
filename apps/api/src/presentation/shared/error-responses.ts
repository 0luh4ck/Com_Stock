import { errorResponseSchema } from '@stock/shared';
import { z } from 'zod';

export const ERROR_RESPONSES = {
  400: errorResponseSchema,
  401: errorResponseSchema,
  403: errorResponseSchema,
  404: errorResponseSchema,
  409: errorResponseSchema,
  429: errorResponseSchema,
} as const;

export const BEARER_SECURITY = [{ bearerAuth: [] }];

export const NO_CONTENT_RESPONSES = { 204: z.null(), ...ERROR_RESPONSES } as const;

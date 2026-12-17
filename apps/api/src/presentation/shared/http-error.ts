import type { ErrorCode } from '@stock/shared';
import { hasZodFastifySchemaValidationErrors } from 'fastify-type-provider-zod';
import { DomainError } from '../../domain/shared/errors.js';

export interface HttpError {
  readonly status: number;
  readonly code: ErrorCode;
  readonly message: string;
  readonly details: readonly unknown[];
}

export const STATUS_BY_CODE: Readonly<Record<ErrorCode, number>> = {
  VALIDATION_ERROR: 400,
  INVALID_CREDENTIALS: 401,
  UNAUTHENTICATED: 401,
  SESSION_EXPIRED: 401,
  FORBIDDEN: 403,
  FORBIDDEN_ORIGIN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  STOCK_INSUFFICIENT: 409,
  PERIOD_CLOSED: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

const INTERNAL: HttpError = {
  status: 500,
  code: 'INTERNAL_ERROR',
  message: 'Erreur interne',
  details: [],
};

function statusOf(error: unknown): number | null {
  if (typeof error !== 'object' || error === null || !('statusCode' in error)) return null;
  return typeof error.statusCode === 'number' ? error.statusCode : null;
}

function fromStatus(status: number): HttpError {
  if (status === 429)
    return { status, code: 'RATE_LIMITED', message: 'Trop de requêtes', details: [] };
  if (status === 404)
    return { status, code: 'NOT_FOUND', message: 'Ressource introuvable', details: [] };
  return { status, code: 'VALIDATION_ERROR', message: 'Requête invalide', details: [] };
}

export function toHttpError(error: unknown): HttpError {
  if (error instanceof DomainError) {
    return {
      status: STATUS_BY_CODE[error.code],
      code: error.code,
      message: error.message,
      details: error.details,
    };
  }
  if (hasZodFastifySchemaValidationErrors(error)) {
    const details = error.validation.map((issue) => ({
      path: issue.instancePath,
      message: issue.message,
    }));
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Données invalides', details };
  }
  const status = statusOf(error);
  return status !== null && status >= 400 && status < 500 ? fromStatus(status) : INTERNAL;
}

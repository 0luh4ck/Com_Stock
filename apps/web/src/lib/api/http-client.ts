import type { z } from 'zod';
import { ApiError, toApiError } from './api-error';
import { getAccessToken } from './token-store';

export const API_BASE = '/api/v1';

export interface RequestOptions<Schema extends z.ZodType> {
  readonly method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly body?: unknown;
  readonly schema: Schema;
}

export function buildInit(method: string, body: unknown): RequestInit {
  const headers: Record<string, string> = {};
  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const init: RequestInit = { method, headers, credentials: 'same-origin' };
  return body === undefined ? init : { ...init, body: JSON.stringify(body) };
}

export async function rawRequest(path: string, method: string, body: unknown): Promise<Response> {
  try {
    return await fetch(`${API_BASE}${path}`, buildInit(method, body));
  } catch {
    throw new ApiError(0, 'NETWORK', 'Le serveur est injoignable');
  }
}

export async function parseResponse<Schema extends z.ZodType>(
  response: Response,
  schema: Schema,
): Promise<z.infer<Schema>> {
  if (!response.ok) throw await toApiError(response);
  return schema.parse(await response.json());
}

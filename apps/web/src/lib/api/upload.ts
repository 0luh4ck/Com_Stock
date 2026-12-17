import type { z } from 'zod';
import { API_BASE, parseResponse } from './http-client';
import { ApiError } from './api-error';
import { refreshSession } from './session-refresh';
import { getAccessToken } from './token-store';

async function send(path: string, file: File): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/octet-stream' };
  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  try {
    return await fetch(`${API_BASE}${path}`, { method: 'POST', headers, body: file });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Le serveur est injoignable');
  }
}

export async function uploadFile<Schema extends z.ZodType>(
  path: string,
  file: File,
  schema: Schema,
): Promise<z.infer<Schema>> {
  let response = await send(path, file);
  if (response.status === 401 && (await refreshSession())) response = await send(path, file);
  return parseResponse(response, schema);
}

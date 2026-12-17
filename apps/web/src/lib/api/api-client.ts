import type { z } from 'zod';
import { parseResponse, rawRequest, type RequestOptions } from './http-client';
import { refreshSession } from './session-refresh';

export async function apiRequest<Schema extends z.ZodType>(
  path: string,
  options: RequestOptions<Schema>,
): Promise<z.infer<Schema>> {
  const method = options.method ?? 'GET';
  let response = await rawRequest(path, method, options.body);
  if (response.status === 401 && !path.startsWith('/auth/')) {
    const renewed = await refreshSession();
    if (renewed) response = await rawRequest(path, method, options.body);
  }
  return parseResponse(response, options.schema);
}

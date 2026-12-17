import { loginResponseSchema, type LoginResponse } from '@stock/shared';
import { parseResponse, rawRequest } from './http-client';
import { setAccessToken } from './token-store';

let pending: Promise<LoginResponse | null> | null = null;

async function callRefresh(): Promise<LoginResponse | null> {
  try {
    const response = await rawRequest('/auth/refresh', 'POST', undefined);
    const session = await parseResponse(response, loginResponseSchema);
    setAccessToken(session.accessToken);
    return session;
  } catch {
    setAccessToken(null);
    return null;
  }
}

export function refreshSession(): Promise<LoginResponse | null> {
  pending ??= callRefresh().finally(() => {
    pending = null;
  });
  return pending;
}

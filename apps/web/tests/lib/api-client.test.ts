import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { apiRequest } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';
import { getAccessToken, setAccessToken } from '@/lib/api/token-store';
import { jsonResponse, session } from './fake-api';

const schema = z.object({ ok: z.boolean() });

beforeEach(() => {
  setAccessToken('ancien');
});

afterEach(() => {
  vi.unstubAllGlobals();
  setAccessToken(null);
});

it('renouvelle le jeton sur 401 puis rejoue la requête avec le nouveau jeton', async () => {
  const responses = [
    jsonResponse(401, { error: { code: 'UNAUTHENTICATED', message: 'x' } }),
    jsonResponse(200, session('nouveau')),
    jsonResponse(200, { ok: true }),
  ];
  const seen: unknown[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((_url: string, init: RequestInit) => {
      seen.push(init.headers);
      return Promise.resolve(responses.shift() ?? jsonResponse(500, {}));
    }),
  );
  expect(await apiRequest('/products', { schema })).toEqual({ ok: true });
  expect(getAccessToken()).toBe('nouveau');
  expect(seen[0]).toMatchObject({ Authorization: 'Bearer ancien' });
  expect(seen[2]).toMatchObject({ Authorization: 'Bearer nouveau' });
});

it('fusionne les renouvellements simultanés en un seul appel', async () => {
  const fetchMock = vi.fn((url: string) =>
    Promise.resolve(
      url.endsWith('/auth/refresh')
        ? jsonResponse(200, session('neuf'))
        : jsonResponse(200, { ok: true }),
    ),
  );
  fetchMock
    .mockResolvedValueOnce(jsonResponse(401, {}))
    .mockResolvedValueOnce(jsonResponse(401, {}));
  vi.stubGlobal('fetch', fetchMock);
  await Promise.all([apiRequest('/a', { schema }), apiRequest('/b', { schema })]);
  const refreshCalls = fetchMock.mock.calls.filter(([url]) => url.endsWith('/auth/refresh'));
  expect(refreshCalls).toHaveLength(1);
});

it('convertit une erreur API en ApiError avec son code, sans renouvellement pour /auth/', async () => {
  const body = { error: { code: 'INVALID_CREDENTIALS', message: 'Identifiants invalides' } };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(401, body)));
  const failure = await apiRequest('/auth/login', { method: 'POST', body: {}, schema }).catch(
    (error: unknown) => error,
  );
  expect(failure).toBeInstanceOf(ApiError);
  expect(failure).toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
});

it('signale un serveur injoignable par le code NETWORK', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('réseau')));
  await expect(apiRequest('/x', { schema })).rejects.toMatchObject({ code: 'NETWORK' });
});

it('efface le jeton quand le renouvellement échoue', async () => {
  const refused = jsonResponse(401, { error: { code: 'SESSION_EXPIRED', message: 'x' } });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(refused));
  await expect(apiRequest('/x', { schema })).rejects.toBeInstanceOf(ApiError);
  expect(getAccessToken()).toBeNull();
});

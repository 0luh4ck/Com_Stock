import type { FastifyInstance, LightMyRequestResponse } from 'fastify';

export const API = '/api/v1';
export const REFRESH_COOKIE = 'refresh_token';

export interface Session {
  readonly accessToken: string;
  readonly refreshCookie: string;
}

export interface RequestSpec {
  readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  readonly url: string;
  readonly headers?: Record<string, string> | undefined;
  readonly payload?: object | undefined;
}

export function readJson(response: LightMyRequestResponse): unknown {
  return response.json<unknown>();
}

export function bearer(session: Session): Record<string, string> {
  return { authorization: `Bearer ${session.accessToken}` };
}

export function send(app: FastifyInstance, spec: RequestSpec): Promise<LightMyRequestResponse> {
  return app.inject({
    method: spec.method,
    url: spec.url,
    ...(spec.headers ? { headers: spec.headers } : {}),
    ...(spec.payload ? { payload: spec.payload } : {}),
  });
}

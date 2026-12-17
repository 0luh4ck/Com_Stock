import { z } from 'zod';
import { loginAs, send, bearer, API, readJson, type Session } from '../support/http.js';
import type { TestContext } from '../support/app-fixture.js';

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiResult {
  readonly status: number;
  readonly json: unknown;
}

export async function callApi(
  context: TestContext,
  session: Session,
  method: Method,
  url: string,
  payload?: object,
): Promise<ApiResult> {
  const response = await send(context.app, {
    method,
    url: `${API}${url}`,
    headers: bearer(session),
    payload,
  });
  return { status: response.statusCode, json: response.body ? readJson(response) : null };
}

export function loginManager(context: TestContext): Promise<Session> {
  return loginAs(context.app, 'MANAGER');
}

export function idOf(result: ApiResult): string {
  return z.object({ id: z.uuid() }).parse(result.json).id;
}

export function rateOf(result: ApiResult): string {
  return z.object({ rate: z.string() }).parse(result.json).rate;
}

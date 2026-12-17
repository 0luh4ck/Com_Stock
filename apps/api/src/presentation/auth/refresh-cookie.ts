import type { FastifyReply, FastifyRequest } from 'fastify';

const COOKIE_NAME = 'refresh_token';
const COOKIE_PATH = '/api/v1/auth';

export function setRefreshCookie(reply: FastifyReply, token: string, expires: Date): void {
  reply.setCookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    path: COOKIE_PATH,
    expires,
  });
}

export function clearRefreshCookie(reply: FastifyReply): void {
  reply.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'strict', path: COOKIE_PATH });
}

export function readRefreshCookie(request: FastifyRequest): string | null {
  return request.cookies[COOKIE_NAME] ?? null;
}

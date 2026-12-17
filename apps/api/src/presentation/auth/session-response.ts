import type { LoginResponse } from '@stock/shared';
import type { FastifyReply } from 'fastify';
import type { LoginResult } from '../../application/auth/login-result.js';
import { setRefreshCookie } from './refresh-cookie.js';

export function sendSession(reply: FastifyReply, result: LoginResult): LoginResponse {
  setRefreshCookie(reply, result.session.refreshToken, result.session.refreshExpiresAt);
  return result.body;
}

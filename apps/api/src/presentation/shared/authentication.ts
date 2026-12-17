import { hasPermission, type Permission } from '@stock/shared';
import type { FastifyRequest, preHandlerAsyncHookHandler } from 'fastify';
import { UnauthenticatedError } from '../../domain/auth/auth-errors.js';
import type { AccessClaims, AccessTokenService } from '../../domain/auth/auth-ports.js';
import { ForbiddenError } from '../../domain/shared/errors.js';

declare module 'fastify' {
  interface FastifyRequest {
    auth: AccessClaims | undefined;
  }
}

const BEARER_PREFIX = 'Bearer ';

export function createAuthenticate(accessTokens: AccessTokenService): preHandlerAsyncHookHandler {
  return async (request) => {
    const header = request.headers.authorization;
    const token = header?.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length) : null;
    const claims = token === null ? null : await accessTokens.verify(token);
    if (claims === null) throw new UnauthenticatedError();
    request.auth = claims;
  };
}

export function requirePermission(permission: Permission): preHandlerAsyncHookHandler {
  return async (request) => {
    if (!request.auth) throw new UnauthenticatedError();
    if (!hasPermission(request.auth.role, permission))
      throw new ForbiddenError('Permission insuffisante');
  };
}

export function authenticatedActor(request: FastifyRequest): { userId: string; ipAddress: string } {
  if (!request.auth) throw new UnauthenticatedError();
  return { userId: request.auth.userId, ipAddress: request.ip };
}

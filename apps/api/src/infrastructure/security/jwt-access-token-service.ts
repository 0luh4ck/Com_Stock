import { ROLES } from '@stock/shared';
import { jwtVerify, SignJWT } from 'jose';
import { z } from 'zod';
import type { AccessClaims, AccessTokenService } from '../../domain/auth/auth-ports.js';
import type { Clock } from '../../domain/shared/clock.js';

const claimsSchema = z.object({ sub: z.uuid(), role: z.enum(ROLES) });

interface JwtOptions {
  readonly secret: string;
  readonly ttlSeconds: number;
  readonly clock: Clock;
}

async function verifyToken(
  token: string,
  key: Uint8Array,
  clock: Clock,
): Promise<AccessClaims | null> {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      currentDate: clock.now(),
    });
    const claims = claimsSchema.parse(payload);
    return { userId: claims.sub, role: claims.role };
  } catch {
    return null;
  }
}

export function createJwtAccessTokenService(options: JwtOptions): AccessTokenService {
  const key = new TextEncoder().encode(options.secret);
  return {
    issue: async (claims) => {
      const issuedAt = Math.floor(options.clock.now().getTime() / 1000);
      const token = await new SignJWT({ role: claims.role })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(claims.userId)
        .setIssuedAt(issuedAt)
        .setExpirationTime(issuedAt + options.ttlSeconds)
        .sign(key);
      return { token, expiresInSeconds: options.ttlSeconds };
    },
    verify: (token) => verifyToken(token, key, options.clock),
  };
}

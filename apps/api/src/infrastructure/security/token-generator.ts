import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import type { TokenGenerator } from '../../domain/auth/auth-ports.js';

export function createTokenGenerator(secret: string): TokenGenerator {
  const hash = (raw: string): string => createHmac('sha256', secret).update(raw).digest('hex');
  return {
    generate: () => {
      const raw = randomBytes(32).toString('base64url');
      return { raw, hash: hash(raw) };
    },
    hash,
    newFamilyId: () => randomUUID(),
  };
}

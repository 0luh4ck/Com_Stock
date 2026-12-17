import type { FastifyBaseLogger } from 'fastify';
import { pino } from 'pino';
import type { Writable } from 'node:stream';

const REDACTED_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  '*.password',
  '*.token',
  '*.secret',
  '*.accessToken',
  '*.refreshToken',
];

export function createLogger(level: string, stream?: Writable): FastifyBaseLogger {
  const options = { level, redact: { paths: REDACTED_PATHS, censor: '[REDACTED]' } };
  return stream ? pino(options, stream) : pino(options);
}

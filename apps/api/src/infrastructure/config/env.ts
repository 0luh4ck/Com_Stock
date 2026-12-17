import { z } from 'zod';
import type { AppConfig } from './app-config.js';

const positiveInteger = (fallback: number) => z.coerce.number().int().positive().default(fallback);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  WEB_ORIGIN: z.url(),
  ACCESS_TOKEN_TTL_MINUTES: positiveInteger(15),
  REFRESH_TOKEN_TTL_DAYS: positiveInteger(7),
  SESSION_INACTIVITY_MINUTES: positiveInteger(30),
  LOGIN_MAX_FAILURES: positiveInteger(5),
  LOGIN_LOCK_MINUTES: positiveInteger(15),
  LOGIN_RATE_LIMIT_PER_MINUTE: positiveInteger(10),
  SSE_HEARTBEAT_MILLISECONDS: positiveInteger(15_000),
});

export class ConfigError extends Error {}

function toAppConfig(env: z.infer<typeof envSchema>): AppConfig {
  return {
    nodeEnv: env.NODE_ENV,
    databaseUrl: env.DATABASE_URL,
    port: env.API_PORT,
    webOrigin: new URL(env.WEB_ORIGIN).origin,
    jwtAccessSecret: env.JWT_ACCESS_SECRET,
    jwtRefreshSecret: env.JWT_REFRESH_SECRET,
    accessTokenTtlSeconds: env.ACCESS_TOKEN_TTL_MINUTES * 60,
    refreshTokenTtlDays: env.REFRESH_TOKEN_TTL_DAYS,
    inactivityMinutes: env.SESSION_INACTIVITY_MINUTES,
    lockout: { maxFailures: env.LOGIN_MAX_FAILURES, lockMinutes: env.LOGIN_LOCK_MINUTES },
    loginRateLimitPerMinute: env.LOGIN_RATE_LIMIT_PER_MINUTE,
    sseHeartbeatMilliseconds: env.SSE_HEARTBEAT_MILLISECONDS,
  };
}

export function loadConfig(source: Record<string, string | undefined>): AppConfig {
  const parsed = envSchema.safeParse(source);
  if (parsed.success) return toAppConfig(parsed.data);
  const names = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
  throw new ConfigError(`Configuration invalide, variables à corriger : ${names}`);
}

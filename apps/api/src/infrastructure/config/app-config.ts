import type { LockoutConfig } from '../../domain/auth/login-policy.js';

export interface AppConfig {
  readonly nodeEnv: 'development' | 'test' | 'production';
  readonly databaseUrl: string;
  readonly port: number;
  readonly webOrigin: string;
  readonly jwtAccessSecret: string;
  readonly jwtRefreshSecret: string;
  readonly accessTokenTtlSeconds: number;
  readonly refreshTokenTtlDays: number;
  readonly inactivityMinutes: number;
  readonly lockout: LockoutConfig;
  readonly loginRateLimitPerMinute: number;
  readonly sseHeartbeatMilliseconds: number;
}

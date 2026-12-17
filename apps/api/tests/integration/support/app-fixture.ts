import { randomBytes } from 'node:crypto';
import { Writable } from 'node:stream';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../../src/app.js';
import type { AppConfig } from '../../../src/infrastructure/config/app-config.js';
import { loadConfig } from '../../../src/infrastructure/config/env.js';
import type { PrismaClient } from '../../../src/infrastructure/database/prisma-client.js';
import { createTestClock, type TestClock } from './test-clock.js';
import { createTestPrisma } from './test-database.js';

export interface TestContext {
  readonly app: FastifyInstance;
  readonly prisma: PrismaClient;
  readonly clock: TestClock;
  readonly config: AppConfig;
  readonly logs: string[];
  readonly secrets: readonly string[];
}

function captureLogs(lines: string[]): Writable {
  return new Writable({
    write(chunk: Buffer, _encoding, done) {
      lines.push(chunk.toString());
      done();
    },
  });
}

export async function createTestApp(overrides: Record<string, string> = {}): Promise<TestContext> {
  const accessSecret = randomBytes(32).toString('hex');
  const refreshSecret = randomBytes(32).toString('hex');
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_URL: process.env['DATABASE_URL_TEST'],
    JWT_ACCESS_SECRET: accessSecret,
    JWT_REFRESH_SECRET: refreshSecret,
    WEB_ORIGIN: 'http://localhost:5173',
    LOGIN_RATE_LIMIT_PER_MINUTE: '1000',
    ...overrides,
  });
  const prisma = createTestPrisma();
  const clock = createTestClock();
  const logs: string[] = [];
  const app = await buildApp({ config, prisma, clock, logStream: captureLogs(logs) });
  await app.ready();
  return { app, prisma, clock, config, logs, secrets: [accessSecret, refreshSecret] };
}

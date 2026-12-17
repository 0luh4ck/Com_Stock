import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const rootEnvPath = new URL('../../.env', import.meta.url).pathname;
if (existsSync(rootEnvPath)) process.loadEnvFile(rootEnvPath);

const port = 3200;
const origin = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '*.spec.ts',
  workers: 1,
  fullyParallel: false,
  timeout: 30000,
  reporter: [['list']],
  use: { baseURL: origin, locale: 'fr-FR', trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'pnpm --filter @stock/api start',
    url: `${origin}/api/docs`,
    timeout: 60000,
    reuseExistingServer: false,
    env: {
      ...process.env,
      DATABASE_URL: process.env['DATABASE_URL_TEST'] ?? '',
      API_PORT: String(port),
      WEB_ORIGIN: origin,
      LOGIN_RATE_LIMIT_PER_MINUTE: '1000',
    },
  },
});

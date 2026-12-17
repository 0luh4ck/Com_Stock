import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

const rootEnvPath = new URL('.env', import.meta.url).pathname;
if (existsSync(rootEnvPath)) process.loadEnvFile(rootEnvPath);

export const vitestConfig = defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      'apps/web',
      {
        test: {
          name: 'unit',
          include: ['apps/*/tests/unit/**/*.test.ts', 'packages/*/tests/**/*.test.ts'],
        },
      },
      {
        test: {
          name: 'integration',
          include: ['apps/*/tests/integration/**/*.test.ts'],
          globalSetup: ['apps/api/tests/integration/global-setup.ts'],
          fileParallelism: false,
          testTimeout: 30000,
          hookTimeout: 60000,
        },
      },
    ],
  },
});

export default vitestConfig;

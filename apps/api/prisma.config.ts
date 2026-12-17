import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

const rootEnvPath = new URL('../../.env', import.meta.url).pathname;
if (existsSync(rootEnvPath)) process.loadEnvFile(rootEnvPath);

export default defineConfig({
  schema: 'prisma/schema',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env['DATABASE_URL'] ?? '',
  },
});

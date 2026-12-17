import { existsSync } from 'node:fs';
import { buildApp } from './app.js';
import { ConfigError, loadConfig } from './infrastructure/config/env.js';
import { createPrismaClient } from './infrastructure/database/prisma-client.js';

const LOOPBACK_HOST = '127.0.0.1';

function loadEnvironmentFile(): void {
  const path = new URL('../../../.env', import.meta.url).pathname;
  if (existsSync(path)) process.loadEnvFile(path);
}

async function start(): Promise<void> {
  loadEnvironmentFile();
  const config = loadConfig(process.env);
  const prisma = createPrismaClient(config.databaseUrl);
  const webRoot = new URL('../../web/dist', import.meta.url).pathname;
  const app = await buildApp({ config, prisma, webRoot });
  const stop = async (): Promise<void> => {
    await app.close();
    await prisma.$disconnect();
  };
  process.once('SIGINT', () => void stop());
  process.once('SIGTERM', () => void stop());
  await app.listen({ host: LOOPBACK_HOST, port: config.port });
}

start().catch((error: unknown) => {
  const message = error instanceof ConfigError ? error.message : 'Démarrage impossible';
  process.stderr.write(`${message}\n`);
  process.exit(1);
});

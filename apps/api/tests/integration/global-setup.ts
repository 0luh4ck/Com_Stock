import { execFileSync } from 'node:child_process';

export function setup(): void {
  const databaseUrl = process.env['DATABASE_URL_TEST'];
  if (!databaseUrl) throw new Error('DATABASE_URL_TEST manquante : lancer pnpm env:init');
  execFileSync('pnpm', ['--filter', '@stock/api', 'exec', 'prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: 'pipe',
  });
}

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

const testUrl = process.env['DATABASE_URL_TEST'];
if (!testUrl) throw new Error('DATABASE_URL_TEST manquante : lancer pnpm env:init');
const env = { ...process.env, DATABASE_URL: testUrl };

function prisma(...args: string[]): void {
  execFileSync('pnpm', ['--filter', '@stock/api', 'exec', 'prisma', ...args], { env, stdio: 'inherit' });
}

const truncate = `
ALTER TABLE audit_logs DISABLE TRIGGER audit_logs_no_truncate;
TRUNCATE TABLE users, currencies, units, warehouses, parties, settings, periods, audit_logs CASCADE;
ALTER TABLE audit_logs ENABLE TRIGGER audit_logs_no_truncate;
`;

prisma('migrate', 'deploy');
execFileSync('docker', ['exec', '-i', 'stock-postgres', 'psql', '-U', 'stock', '-d', 'stock_test', '-v', 'ON_ERROR_STOP=1'], {
  input: truncate,
  stdio: ['pipe', 'inherit', 'inherit'],
});
prisma('db', 'seed');

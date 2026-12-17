import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const ENV_PATH = '.env';
const EXAMPLE_PATH = '.env.example';
const PLACEHOLDER = 'CHANGE_ME';

function generateSecret(): string {
  return randomBytes(32).toString('hex');
}

function generatePassword(): string {
  return randomBytes(12).toString('base64url');
}

function fillPlaceholders(template: string): string {
  const databasePassword = generatePassword();
  return template
    .split('\n')
    .map((line) => {
      const [key = ''] = line.split('=');
      if (!line.includes(PLACEHOLDER)) return line;
      if (key.startsWith('JWT_')) return line.replace(PLACEHOLDER, generateSecret());
      if (key === 'SEED_DEFAULT_PASSWORD')
        return line.replace(PLACEHOLDER, `Stock-${generatePassword()}`);
      return line.replaceAll(PLACEHOLDER, databasePassword);
    })
    .join('\n');
}

function main(): void {
  if (existsSync(ENV_PATH)) {
    process.stdout.write('.env existe déjà : aucun changement\n');
    return;
  }
  writeFileSync(ENV_PATH, fillPlaceholders(readFileSync(EXAMPLE_PATH, 'utf8')), { mode: 0o600 });
  process.stdout.write('.env créé avec des secrets aléatoires\n');
}

main();

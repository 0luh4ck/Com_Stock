import { expect, it } from 'vitest';
import { emailOf, TEST_PASSWORD } from '../support/accounts.js';
import { postLogin } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const email = emailOf('MANAGER');

async function failTimes(count: number): Promise<void> {
  for (let attempt = 0; attempt < count; attempt += 1) {
    await postLogin(context().app, email, 'mauvais-mot-de-passe');
  }
}

it('bloque le compte après 5 échecs même avec le bon mot de passe', async () => {
  await failTimes(5);
  const response = await postLogin(context().app, email, TEST_PASSWORD);
  const user = await context().prisma.user.findFirstOrThrow({ where: { email } });
  expect(response.statusCode).toBe(401);
  expect(user.lockedUntil).not.toBeNull();
});

it('ne bloque pas avant le cinquième échec', async () => {
  await failTimes(4);
  const response = await postLogin(context().app, email, TEST_PASSWORD);
  expect(response.statusCode).toBe(200);
});

it('débloque le compte une fois la durée de blocage écoulée', async () => {
  await failTimes(5);
  context().clock.advanceMinutes(16);
  const response = await postLogin(context().app, email, TEST_PASSWORD);
  expect(response.statusCode).toBe(200);
});

it('remet le compteur à zéro après une connexion réussie', async () => {
  await failTimes(3);
  await postLogin(context().app, email, TEST_PASSWORD);
  const user = await context().prisma.user.findFirstOrThrow({ where: { email } });
  expect(user.failedLoginCount).toBe(0);
});

it('journalise le blocage', async () => {
  await failTimes(5);
  const locked = await context().prisma.auditLog.count({ where: { action: 'ACCOUNT_LOCKED' } });
  expect(locked).toBe(1);
});

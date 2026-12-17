import { randomBytes } from 'node:crypto';
import type { Role } from '@stock/shared';
import argon2 from 'argon2';
import type { PrismaClient } from '../../../src/infrastructure/database/prisma-client.js';

export const TEST_PASSWORD = `Test-${randomBytes(12).toString('base64url')}`;

export function emailOf(role: Role): string {
  return `${role.toLowerCase()}@test.local`;
}

let cachedHash: Promise<string> | undefined;

function hashedTestPassword(): Promise<string> {
  cachedHash ??= argon2.hash(TEST_PASSWORD, { type: argon2.argon2id });
  return cachedHash;
}

async function createUserFor(
  prisma: PrismaClient,
  role: Role,
  passwordHash: string,
): Promise<string> {
  const user = await prisma.user.create({
    data: { email: emailOf(role), passwordHash, displayName: role, role },
  });
  return user.id;
}

export async function createAccounts(prisma: PrismaClient): Promise<Record<Role, string>> {
  const passwordHash = await hashedTestPassword();
  return {
    ADMIN: await createUserFor(prisma, 'ADMIN', passwordHash),
    MANAGER: await createUserFor(prisma, 'MANAGER', passwordHash),
    STOREKEEPER: await createUserFor(prisma, 'STOREKEEPER', passwordHash),
    AUDITOR: await createUserFor(prisma, 'AUDITOR', passwordHash),
  };
}

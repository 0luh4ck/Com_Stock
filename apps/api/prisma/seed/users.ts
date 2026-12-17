import argon2 from 'argon2';
import type { Role } from '../../src/infrastructure/generated/prisma/client.js';
import type { PrismaClient } from '../../src/infrastructure/database/prisma-client.js';

interface DemoUser {
  readonly email: string;
  readonly displayName: string;
  readonly role: Role;
}

function demoUsers(adminEmail: string): DemoUser[] {
  const domain = adminEmail.split('@')[1] ?? 'stock.local';
  return [
    { email: adminEmail, displayName: 'Administrateur', role: 'ADMIN' },
    { email: `manager@${domain}`, displayName: 'Gestionnaire de stock', role: 'MANAGER' },
    { email: `magasinier@${domain}`, displayName: 'Magasinier', role: 'STOREKEEPER' },
    { email: `auditeur@${domain}`, displayName: 'Auditeur', role: 'AUDITOR' },
  ];
}

async function ensureUser(
  prisma: PrismaClient,
  user: DemoUser,
  passwordHash: string,
): Promise<string> {
  const existing = await prisma.user.findFirst({ where: { email: user.email } });
  if (existing) return existing.id;
  const created = await prisma.user.create({ data: { ...user, passwordHash } });
  return created.id;
}

export async function seedUsers(
  prisma: PrismaClient,
  adminEmail: string,
  password: string,
): Promise<string> {
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  let adminId = '';
  for (const user of demoUsers(adminEmail)) {
    const id = await ensureUser(prisma, user, passwordHash);
    if (user.role === 'ADMIN') adminId = id;
  }
  return adminId;
}

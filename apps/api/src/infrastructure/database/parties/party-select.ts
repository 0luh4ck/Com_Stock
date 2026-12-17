import type { Prisma } from '../../generated/prisma/client.js';

export const PARTY_SELECT = {
  id: true,
  type: true,
  code: true,
  name: true,
  currencyCode: true,
  email: true,
  phone: true,
} satisfies Prisma.PartySelect;

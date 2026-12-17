import type { Prisma } from '../../generated/prisma/client.js';

export const UNIT_SELECT = { id: true, code: true, name: true } satisfies Prisma.UnitSelect;

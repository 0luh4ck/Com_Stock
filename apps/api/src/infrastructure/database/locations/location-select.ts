import type { Prisma } from '../../generated/prisma/client.js';

export const LOCATION_SELECT = {
  id: true,
  warehouseId: true,
  parentId: true,
  type: true,
  code: true,
  name: true,
} satisfies Prisma.LocationSelect;

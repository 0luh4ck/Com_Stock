import type { CreateCurrency, UpdateCurrency } from '@stock/shared';
import type { CurrencyStore } from '../../../domain/money/money-ports.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';

const CURRENCY_SELECT = {
  code: true,
  name: true,
  decimals: true,
  isReference: true,
  isActive: true,
} satisfies Prisma.CurrencySelect;

export function createCurrencyStore(db: DatabaseClient): CurrencyStore {
  return {
    list: () => db.currency.findMany({ select: CURRENCY_SELECT, orderBy: { code: 'asc' } }),
    findByCode: (code: string) =>
      db.currency.findUnique({ where: { code }, select: CURRENCY_SELECT }),
    create: (data: CreateCurrency) => db.currency.create({ data, select: CURRENCY_SELECT }),
    update: (code: string, patch: UpdateCurrency) =>
      db.currency.update({
        where: { code },
        data: {
          ...(patch.name === undefined ? {} : { name: patch.name }),
          ...(patch.isActive === undefined ? {} : { isActive: patch.isActive }),
        },
        select: CURRENCY_SELECT,
      }),
  };
}

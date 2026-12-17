import type { SettingStore } from '../../../domain/money/money-ports.js';
import type { DatabaseClient } from '../database-client.js';

const SETTING_SELECT = { key: true, value: true } as const;

export function createSettingStore(db: DatabaseClient): SettingStore {
  return {
    list: () => db.setting.findMany({ select: SETTING_SELECT, orderBy: { key: 'asc' } }),
    find: (key: string) => db.setting.findUnique({ where: { key }, select: SETTING_SELECT }),
    upsert: (key: string, value: string) =>
      db.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
        select: SETTING_SELECT,
      }),
    hasStockMovements: async () => (await db.stockMovement.count({ take: 1 })) > 0,
  };
}

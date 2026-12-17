import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import { Prisma, type PrismaClient } from '../generated/prisma/client.js';
import { createAuditRepository } from './audit/audit.repository.js';
import { createRefreshTokenRepository } from './auth/refresh-token.repository.js';
import type { DatabaseClient } from './database-client.js';
import { createCurrencyStore } from './currencies/currency.store.js';
import { createExchangeRateStore } from './exchange-rates/exchange-rate.store.js';
import { createLocationStore } from './locations/location.store.js';
import { createPartyStore } from './parties/party.store.js';
import { createProductStore } from './products/product.store.js';
import { createMovementStore } from './stock/movements/movement.store.js';
import { createPeriodStore } from './stock/period.store.js';
import { createStockLevelStore } from './stock/levels/stock-level.store.js';
import { createValuationStore } from './stock/valuation/valuation.store.js';
import { createSettingStore } from './settings/setting.store.js';
import { createUnitStore } from './units/unit.store.js';
import { createUserRepository } from './users/user.repository.js';
import { createWarehouseStore } from './warehouses/warehouse.store.js';

const TRANSACTION_TIMEOUT_MILLISECONDS = 10_000;

function createContext(db: DatabaseClient) {
  return {
    users: createUserRepository(db),
    refreshTokens: createRefreshTokenRepository(db),
    audit: createAuditRepository(db),
    units: createUnitStore(db),
    products: createProductStore(db),
    parties: createPartyStore(db),
    warehouses: createWarehouseStore(db),
    locations: createLocationStore(db),
    currencies: createCurrencyStore(db),
    exchangeRates: createExchangeRateStore(db),
    settings: createSettingStore(db),
    stockLevels: createStockLevelStore(db),
    movements: createMovementStore(db),
    periods: createPeriodStore(db),
    valuations: createValuationStore(db),
  };
}

export function createPrismaUnitOfWork(prisma: PrismaClient): UnitOfWork {
  return {
    run: (work) =>
      prisma.$transaction((tx) => work(createContext(tx)), {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        timeout: TRANSACTION_TIMEOUT_MILLISECONDS,
      }),
  };
}

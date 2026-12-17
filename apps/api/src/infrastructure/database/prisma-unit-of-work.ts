import type { AlertEvent } from '@stock/shared';
import type { EventPublisher } from '../../domain/shared/event-publisher.js';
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
import { createStockContext } from './prisma-stock-context.js';
import { createSettingStore } from './settings/setting.store.js';
import { createUnitStore } from './units/unit.store.js';
import { createUserRepository } from './users/user.repository.js';
import { createWarehouseStore } from './warehouses/warehouse.store.js';

const TRANSACTION_TIMEOUT_MILLISECONDS = 10_000;

function createContext(db: DatabaseClient, events: EventPublisher) {
  return {
    events,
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
    ...createStockContext(db),
  };
}

export function createPrismaUnitOfWork(
  prisma: PrismaClient,
  publisher: EventPublisher,
): UnitOfWork {
  return {
    run: async (work) => {
      const pending: AlertEvent[] = [];
      const events = { publish: (event: AlertEvent) => void pending.push(event) };
      const result = await prisma.$transaction((tx) => work(createContext(tx, events)), {
        isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
        timeout: TRANSACTION_TIMEOUT_MILLISECONDS,
      });
      for (const event of pending) publisher.publish(event);
      return result;
    },
  };
}

import type {
  CreateCurrency,
  CreateExchangeRate,
  Currency,
  ExchangeRate,
  ExchangeRateListQuery,
  Setting,
  UpdateCurrency,
} from '@stock/shared';
import type { Page } from '../shared/entity-store.js';

export interface CurrencyStore {
  list(): Promise<readonly Currency[]>;
  findByCode(code: string): Promise<Currency | null>;
  create(data: CreateCurrency): Promise<Currency>;
  update(code: string, patch: UpdateCurrency): Promise<Currency>;
}

export interface NewExchangeRate extends CreateExchangeRate {
  readonly effectiveFrom: string;
  readonly createdById: string;
}

export interface ExchangeRateStore {
  list(query: ExchangeRateListQuery): Promise<Page<ExchangeRate>>;
  create(data: NewExchangeRate): Promise<ExchangeRate>;
  findEffective(currencyCode: string, at: Date): Promise<ExchangeRate | null>;
}

export interface SettingStore {
  list(): Promise<readonly Setting[]>;
  find(key: string): Promise<Setting | null>;
  upsert(key: string, value: string): Promise<Setting>;
  hasStockMovements(): Promise<boolean>;
}

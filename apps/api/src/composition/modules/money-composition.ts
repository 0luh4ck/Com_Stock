import {
  createCreateCurrency,
  createListCurrencies,
  createUpdateCurrency,
} from '../../application/money/currency-use-cases.js';
import {
  createCreateExchangeRate,
  createGetEffectiveRate,
  createListExchangeRates,
} from '../../application/money/exchange-rate-use-cases.js';
import {
  createListSettings,
  createUpdateSetting,
} from '../../application/money/setting-use-cases.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface MoneyServices {
  readonly currencies: {
    readonly list: ReturnType<typeof createListCurrencies>;
    readonly create: ReturnType<typeof createCreateCurrency>;
    readonly update: ReturnType<typeof createUpdateCurrency>;
  };
  readonly exchangeRates: {
    readonly list: ReturnType<typeof createListExchangeRates>;
    readonly create: ReturnType<typeof createCreateExchangeRate>;
    readonly effective: ReturnType<typeof createGetEffectiveRate>;
  };
  readonly settings: {
    readonly list: ReturnType<typeof createListSettings>;
    readonly update: ReturnType<typeof createUpdateSetting>;
  };
}

export function createMoneyServices(deps: EntityDeps): MoneyServices {
  const { unitOfWork } = deps;
  return {
    currencies: {
      list: createListCurrencies(unitOfWork),
      create: createCreateCurrency(unitOfWork),
      update: createUpdateCurrency(unitOfWork),
    },
    exchangeRates: {
      list: createListExchangeRates(deps),
      create: createCreateExchangeRate(deps),
      effective: createGetEffectiveRate(deps),
    },
    settings: { list: createListSettings(unitOfWork), update: createUpdateSetting(unitOfWork) },
  };
}

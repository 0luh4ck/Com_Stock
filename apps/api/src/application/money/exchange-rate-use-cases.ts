import type {
  CreateExchangeRate,
  EffectiveRateQuery,
  ExchangeRate,
  ExchangeRateListQuery,
} from '@stock/shared';
import { referenceRate } from '../../domain/money/exchange-rate-rules.js';
import type { Page } from '../../domain/shared/entity-store.js';
import { NotFoundError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';

async function assertRateCurrency(context: TransactionContext, code: string): Promise<void> {
  const currency = await context.currencies.findByCode(code);
  if (!currency?.isActive) throw new UnprocessableError('Devise introuvable ou inactive');
  if (currency.isReference) {
    throw new UnprocessableError('La devise de référence a un taux fixe de 1');
  }
}

export function createListExchangeRates(deps: EntityDeps) {
  return (query: ExchangeRateListQuery): Promise<Page<ExchangeRate>> =>
    deps.unitOfWork.run((context) => context.exchangeRates.list(query));
}

export function createCreateExchangeRate(deps: EntityDeps) {
  return (data: CreateExchangeRate, actor: Actor): Promise<ExchangeRate> =>
    deps.unitOfWork.run(async (context) => {
      await assertRateCurrency(context, data.currencyCode);
      const effectiveFrom = data.effectiveFrom ?? deps.clock.now().toISOString();
      const rate = await context.exchangeRates.create({
        ...data,
        effectiveFrom,
        createdById: actor.userId,
      });
      const change = {
        entityType: 'ExchangeRate',
        entityId: rate.id,
        action: 'EXCHANGE_RATE_CREATED',
      };
      await recordChange(context, actor, { ...change, after: { ...rate } });
      return rate;
    });
}

export function createGetEffectiveRate(deps: EntityDeps) {
  return (query: EffectiveRateQuery): Promise<ExchangeRate> =>
    deps.unitOfWork.run(async (context) => {
      const at = query.at === undefined ? deps.clock.now() : new Date(query.at);
      const currency = await context.currencies.findByCode(query.currencyCode);
      if (!currency) throw new NotFoundError('Devise introuvable');
      if (currency.isReference) return referenceRate(currency.code, at);
      const rate = await context.exchangeRates.findEffective(query.currencyCode, at);
      if (!rate) throw new NotFoundError('Aucun taux en vigueur à cette date');
      return rate;
    });
}

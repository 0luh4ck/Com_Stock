import { ExactDecimal, toMoney, type Decimal } from '../../../domain/shared/decimal.js';
import { UnprocessableError } from '../../../domain/shared/errors.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';

export interface ResolvedMoney {
  readonly currencyCode: string;
  readonly exchangeRate: Decimal;
}

const DEFAULT_REFERENCE_CURRENCY = 'XOF';

export async function referenceCurrencyCode(context: TransactionContext): Promise<string> {
  const setting = await context.settings.find('currency.reference');
  return setting?.value ?? DEFAULT_REFERENCE_CURRENCY;
}

async function rateOf(context: TransactionContext, code: string, at: Date): Promise<Decimal> {
  const rate = await context.exchangeRates.findEffective(code, at);
  if (!rate) throw new UnprocessableError(`Aucun taux de change pour ${code} à cette date`);
  return new ExactDecimal(rate.rate);
}

export async function resolveMoney(
  context: TransactionContext,
  requested: string | undefined,
  at: Date,
): Promise<ResolvedMoney> {
  const reference = await referenceCurrencyCode(context);
  const code = requested ?? reference;
  const currency = await context.currencies.findByCode(code);
  if (!currency?.isActive) throw new UnprocessableError('Devise introuvable ou inactive');
  const exchangeRate = code === reference ? new ExactDecimal(1) : await rateOf(context, code, at);
  return { currencyCode: code, exchangeRate };
}

export function toReferenceCost(unitCost: Decimal, exchangeRate: Decimal): Decimal {
  return toMoney(unitCost.mul(exchangeRate));
}

import type { Movement } from '@stock/shared';
import { ExactDecimal, toMoney, type Decimal } from '../../../domain/shared/decimal.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import { pumpAverageCost } from '../../../domain/valuation/pump.js';
import type { ValuationStrategy } from '../../valuation/valuation-strategy.js';
import { referenceCurrencyCode, resolveMoney, toReferenceCost } from '../resolve/resolve-money.js';
import type { PlannedMovement } from './planned-movement.js';

export interface PricingStep {
  readonly strategy: ValuationStrategy;
  readonly occurredAt: Date;
  readonly previous: Movement | null;
}

export interface Priced {
  readonly unitCost: string;
  readonly currencyCode: string;
  readonly exchangeRate: string;
  readonly value: string;
  readonly receiptCost: Decimal | null;
}

const RECEIPT_TYPES = ['IN', 'RETURN_CUSTOMER', 'ADJUSTMENT_IN'];

async function priceReceipt(
  context: TransactionContext,
  step: PricingStep,
  movement: PlannedMovement,
): Promise<Priced> {
  const money = await resolveMoney(context, movement.currencyCode ?? undefined, step.occurredAt);
  const unitCost =
    movement.unitCost ?? pumpAverageCost(await context.valuations.find(movement.productId));
  const receiptCost = toReferenceCost(unitCost, money.exchangeRate);
  const value = toMoney(movement.quantity.mul(receiptCost));
  return {
    unitCost: unitCost.toString(),
    currencyCode: money.currencyCode,
    exchangeRate: money.exchangeRate.toString(),
    value: value.toString(),
    receiptCost,
  };
}

async function priceOutgoing(
  context: TransactionContext,
  step: PricingStep,
  movement: PlannedMovement,
): Promise<Priced> {
  const { strategy } = step;
  const { productId, quantity } = movement;
  const value =
    movement.type === 'TRANSFER_OUT'
      ? await strategy.peek(context, productId, quantity)
      : await strategy.issue(context, productId, quantity);
  return fixedPrice(await referenceCurrencyCode(context), value, movement.quantity);
}

function fixedPrice(currencyCode: string, value: Decimal, quantity: Decimal): Priced {
  const unitCost = toMoney(value.div(quantity));
  const rate = new ExactDecimal(1).toString();
  return {
    unitCost: unitCost.toString(),
    currencyCode,
    exchangeRate: rate,
    value: value.toString(),
    receiptCost: null,
  };
}

export async function priceMovement(
  context: TransactionContext,
  step: PricingStep,
  movement: PlannedMovement,
): Promise<Priced> {
  if (RECEIPT_TYPES.includes(movement.type)) return priceReceipt(context, step, movement);
  if (movement.type === 'TRANSFER_IN' && step.previous) {
    return fixedPrice(
      step.previous.currencyCode,
      new ExactDecimal(step.previous.value),
      movement.quantity,
    );
  }
  return priceOutgoing(context, step, movement);
}

import type { Decimal } from '../../../domain/shared/decimal.js';
import { resolveOccurredAt } from '../../../domain/stock/movement-date.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import type { StockDeps } from '../stock-deps.js';
import { assertParty } from './resolve-party.js';
import { assertBin, factorOf, loadStockableProduct, toBaseUnits } from './resolve-placement.js';

export interface LineInput {
  readonly productId: string;
  readonly locationId: string;
  readonly quantity: string;
  readonly unitId?: string | undefined;
  readonly occurredAt?: string | undefined;
  readonly partyId?: string | undefined;
}

export interface ResolvedLine {
  readonly occurredAt: Date;
  readonly quantity: Decimal;
  readonly factor: Decimal;
}

export async function resolveLine(
  context: TransactionContext,
  deps: StockDeps,
  input: LineInput,
  partyType: 'SUPPLIER' | 'CUSTOMER' | null,
): Promise<ResolvedLine> {
  const occurredAt = resolveOccurredAt(input.occurredAt, deps.clock.now());
  const product = await loadStockableProduct(context, input.productId);
  await assertBin(context, input.locationId);
  await assertParty(context, input.partyId, partyType);
  const factor = factorOf(product, input.unitId);
  return { occurredAt, quantity: toBaseUnits(input.quantity, factor), factor };
}

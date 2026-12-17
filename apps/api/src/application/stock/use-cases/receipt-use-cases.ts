import type { CustomerReturnInput, MovementResult, ReceiptInput } from '@stock/shared';
import { ExactDecimal } from '../../../domain/shared/decimal.js';
import type { Actor } from '../../shared/actor.js';
import { executeBatch } from '../batch/execute-batch.js';
import type { PlannedMovement } from '../batch/planned-movement.js';
import { resolveLine } from '../resolve/resolve-line.js';
import type { StockDeps } from '../stock-deps.js';

type ReceiptLike = ReceiptInput | CustomerReturnInput;

function receiptMovement(
  input: ReceiptLike,
  type: PlannedMovement['type'],
  quantity: PlannedMovement['quantity'],
  factor: PlannedMovement['quantity'],
): PlannedMovement {
  return {
    type,
    productId: input.productId,
    locationId: input.locationId,
    quantity,
    unitCost: input.unitCost === undefined ? null : new ExactDecimal(input.unitCost).div(factor),
    currencyCode: input.currencyCode ?? null,
    partyId: input.partyId ?? null,
    reference: input.reference ?? null,
    note: input.note ?? null,
  };
}

function createReceiptUseCase(deps: StockDeps, type: 'IN' | 'RETURN_CUSTOMER') {
  const partyType = type === 'IN' ? 'SUPPLIER' : 'CUSTOMER';
  return (input: ReceiptLike, actor: Actor): Promise<MovementResult> =>
    deps.unitOfWork.run(async (context) => {
      const line = await resolveLine(context, deps, input, partyType);
      const movement = receiptMovement(input, type, line.quantity, line.factor);
      const batch = {
        groupReference: deps.newId(),
        occurredAt: line.occurredAt,
        movements: [movement],
      };
      return executeBatch(context, actor, batch);
    });
}

export function createRecordReceipt(deps: StockDeps) {
  return createReceiptUseCase(deps, 'IN');
}

export function createRecordCustomerReturn(deps: StockDeps) {
  return createReceiptUseCase(deps, 'RETURN_CUSTOMER');
}

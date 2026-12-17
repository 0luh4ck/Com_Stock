import type { MovementResult, TransferInput } from '@stock/shared';
import { InvalidRequestError } from '../../../domain/shared/validation-errors.js';
import type { Actor } from '../../shared/actor.js';
import { executeBatch } from '../batch/execute-batch.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import type { MovementBatch, PlannedMovement } from '../batch/planned-movement.js';
import { assertBin } from '../resolve/resolve-placement.js';
import { resolveLine } from '../resolve/resolve-line.js';
import type { StockDeps } from '../stock-deps.js';

function leg(
  input: TransferInput,
  type: PlannedMovement['type'],
  locationId: string,
  quantity: PlannedMovement['quantity'],
): PlannedMovement {
  return {
    type,
    productId: input.productId,
    locationId,
    quantity,
    unitCost: null,
    currencyCode: null,
    partyId: null,
    reference: input.reference ?? null,
    note: input.note ?? null,
  };
}

async function prepareTransfer(
  context: TransactionContext,
  deps: StockDeps,
  input: TransferInput,
): Promise<MovementBatch> {
  const source = { ...input, locationId: input.fromLocationId };
  const line = await resolveLine(context, deps, source, null);
  await assertBin(context, input.toLocationId);
  const movements = [
    leg(input, 'TRANSFER_OUT', input.fromLocationId, line.quantity),
    leg(input, 'TRANSFER_IN', input.toLocationId, line.quantity),
  ];
  return { groupReference: deps.newId(), occurredAt: line.occurredAt, movements };
}

export function createRecordTransfer(deps: StockDeps) {
  return (input: TransferInput, actor: Actor): Promise<MovementResult> => {
    if (input.fromLocationId === input.toLocationId) {
      throw new InvalidRequestError('Source et destination identiques');
    }
    return deps.unitOfWork.run(async (context) =>
      executeBatch(context, actor, await prepareTransfer(context, deps, input)),
    );
  };
}

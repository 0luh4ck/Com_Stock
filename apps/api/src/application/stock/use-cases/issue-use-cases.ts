import type { IssueInput, MovementResult, SupplierReturnInput } from '@stock/shared';
import type { Actor } from '../../shared/actor.js';
import { executeBatch } from '../batch/execute-batch.js';
import type { PlannedMovement } from '../batch/planned-movement.js';
import { resolveLine } from '../resolve/resolve-line.js';
import type { StockDeps } from '../stock-deps.js';

function issueMovement(
  input: IssueInput | SupplierReturnInput,
  type: PlannedMovement['type'],
  quantity: PlannedMovement['quantity'],
): PlannedMovement {
  return {
    type,
    productId: input.productId,
    locationId: input.locationId,
    quantity,
    unitCost: null,
    currencyCode: null,
    partyId: input.partyId ?? null,
    reference: input.reference ?? null,
    note: input.note ?? null,
  };
}

function createIssueUseCase(deps: StockDeps, type: 'OUT' | 'RETURN_SUPPLIER') {
  const partyType = type === 'OUT' ? null : 'SUPPLIER';
  return (input: IssueInput | SupplierReturnInput, actor: Actor): Promise<MovementResult> =>
    deps.unitOfWork.run(async (context) => {
      const line = await resolveLine(context, deps, input, partyType);
      const movement = issueMovement(input, type, line.quantity);
      const batch = {
        groupReference: deps.newId(),
        occurredAt: line.occurredAt,
        movements: [movement],
      };
      return executeBatch(context, actor, batch);
    });
}

export function createRecordIssue(deps: StockDeps) {
  return createIssueUseCase(deps, 'OUT');
}

export function createRecordSupplierReturn(deps: StockDeps) {
  return createIssueUseCase(deps, 'RETURN_SUPPLIER');
}

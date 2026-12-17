import type { ClosePeriod, CloseYear, Period } from '@stock/shared';
import { ConflictError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { findClosureViolation, monthsOfYearToClose } from '../../domain/periods/period-rules.js';
import type { PeriodKey } from '../../domain/periods/period-keys.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';

async function assertClosable(
  context: TransactionContext,
  key: PeriodKey,
  now: Date,
): Promise<void> {
  const last = await context.periods.last();
  const earliest = await context.movements.earliestOccurredAt();
  const violation = findClosureViolation(key, last, earliest, now);
  if (violation?.kind === 'UNFINISHED') throw new UnprocessableError(violation.message);
  if (violation) throw new ConflictError(violation.message);
}

async function closeMonth(
  context: TransactionContext,
  actor: Actor,
  key: PeriodKey,
  now: Date,
): Promise<Period> {
  await assertClosable(context, key, now);
  const period = await context.periods.close(key, actor.userId, now);
  const entityId = `${key.year}-${key.month}`;
  const change = { entityType: 'Period', entityId, action: 'PERIOD_CLOSED' };
  await recordChange(context, actor, { ...change, after: { ...period } });
  return period;
}

export function createClosePeriod(deps: EntityDeps) {
  return (input: ClosePeriod, actor: Actor): Promise<Period> =>
    deps.unitOfWork.run(async (context) => {
      await context.periods.lockExclusive();
      return closeMonth(context, actor, input, deps.clock.now());
    });
}

export function createCloseYear(deps: EntityDeps) {
  return (input: CloseYear, actor: Actor): Promise<readonly Period[]> =>
    deps.unitOfWork.run(async (context) => {
      await context.periods.lockExclusive();
      const months = monthsOfYearToClose(input.year, await context.periods.last());
      if (months.length === 0) throw new ConflictError('Cette année est déjà clôturée');
      const closed: Period[] = [];
      for (const key of months)
        closed.push(await closeMonth(context, actor, key, deps.clock.now()));
      return closed;
    });
}

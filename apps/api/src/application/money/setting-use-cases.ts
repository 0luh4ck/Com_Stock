import type { Setting, SettingKey } from '@stock/shared';
import { findSettingViolation } from '../../domain/money/setting-rules.js';
import { ConflictError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext, UnitOfWork } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';

async function assertSettingChangeable(
  context: TransactionContext,
  key: SettingKey,
  value: string,
): Promise<void> {
  const violation = findSettingViolation(key, value);
  if (violation !== null) throw new UnprocessableError(violation);
  if (key === 'valuation.method' && (await context.settings.hasStockMovements())) {
    throw new ConflictError('La méthode de valorisation est verrouillée dès le premier mouvement');
  }
}

export function createListSettings(unitOfWork: UnitOfWork) {
  return (): Promise<readonly Setting[]> => unitOfWork.run((context) => context.settings.list());
}

export function createUpdateSetting(unitOfWork: UnitOfWork) {
  return (key: SettingKey, value: string, actor: Actor): Promise<Setting> =>
    unitOfWork.run(async (context) => {
      await assertSettingChangeable(context, key, value);
      const before = await context.settings.find(key);
      const after = await context.settings.upsert(key, value);
      const change = { entityType: 'Setting', entityId: key, action: 'SETTING_UPDATED' };
      await recordChange(context, actor, {
        ...change,
        before: before ? { ...before } : null,
        after: { ...after },
      });
      return after;
    });
}

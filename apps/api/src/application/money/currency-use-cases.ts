import type { CreateCurrency, Currency, UpdateCurrency } from '@stock/shared';
import { ConflictError, NotFoundError, UnprocessableError } from '../../domain/shared/errors.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';

export function createListCurrencies(unitOfWork: UnitOfWork) {
  return (): Promise<readonly Currency[]> => unitOfWork.run((context) => context.currencies.list());
}

export function createCreateCurrency(unitOfWork: UnitOfWork) {
  return (data: CreateCurrency, actor: Actor): Promise<Currency> =>
    unitOfWork.run(async (context) => {
      if (await context.currencies.findByCode(data.code))
        throw new ConflictError('Devise déjà définie');
      const currency = await context.currencies.create(data);
      const change = {
        entityType: 'Currency',
        entityId: currency.code,
        action: 'CURRENCY_CREATED',
      };
      await recordChange(context, actor, { ...change, after: { ...currency } });
      return currency;
    });
}

export function createUpdateCurrency(unitOfWork: UnitOfWork) {
  return (code: string, patch: UpdateCurrency, actor: Actor): Promise<Currency> =>
    unitOfWork.run(async (context) => {
      const before = await context.currencies.findByCode(code);
      if (!before) throw new NotFoundError('Devise introuvable');
      if (before.isReference && patch.isActive === false) {
        throw new UnprocessableError('La devise de référence ne peut pas être désactivée');
      }
      const after = await context.currencies.update(code, patch);
      const change = { entityType: 'Currency', entityId: code, action: 'CURRENCY_UPDATED' };
      await recordChange(context, actor, { ...change, before: { ...before }, after: { ...after } });
      return after;
    });
}

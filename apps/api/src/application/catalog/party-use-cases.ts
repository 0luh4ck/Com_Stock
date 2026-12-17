import { UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { createEntityUseCases } from '../shared/crud/entity-use-cases.js';
import type { EntityDeps } from '../shared/entity-deps.js';

interface WithCurrency {
  readonly currencyCode?: string | null | undefined;
}

async function assertCurrencyUsable(
  context: TransactionContext,
  data: WithCurrency,
): Promise<void> {
  if (data.currencyCode === undefined || data.currencyCode === null) return;
  const currency = await context.currencies.findByCode(data.currencyCode);
  if (!currency?.isActive) throw new UnprocessableError('Devise introuvable ou inactive');
}

export function createPartyUseCases(deps: EntityDeps) {
  return createEntityUseCases({
    ...deps,
    entityType: 'Party',
    actionPrefix: 'PARTY',
    label: 'Tiers',
    store: (context) => context.parties,
    idOf: (party) => party.id,
    snapshot: (party) => ({ ...party }),
    beforeCreate: assertCurrencyUsable,
    beforeUpdate: assertCurrencyUsable,
  });
}

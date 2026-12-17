import { UnprocessableError } from '../../../domain/shared/errors.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';

export async function assertParty(
  context: TransactionContext,
  partyId: string | undefined,
  expectedType: 'SUPPLIER' | 'CUSTOMER' | null,
): Promise<void> {
  if (partyId === undefined) return;
  const party = await context.parties.findById(partyId);
  if (!party) throw new UnprocessableError('Tiers introuvable ou archivé');
  if (expectedType !== null && party.type !== expectedType) {
    throw new UnprocessableError(`Le tiers doit être de type ${expectedType}`);
  }
}

import type { Inventory } from '@stock/shared';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export async function loadLockedInventory(
  context: TransactionContext,
  id: string,
): Promise<Inventory> {
  await context.inventories.lock(id);
  const inventory = await context.inventories.findById(id);
  if (!inventory) throw new NotFoundError('Inventaire introuvable');
  return inventory;
}

import type { PurchaseOrder } from '@stock/shared';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export async function loadLockedOrder(
  context: TransactionContext,
  id: string,
): Promise<PurchaseOrder> {
  await context.purchaseOrders.lock(id);
  const order = await context.purchaseOrders.findById(id);
  if (!order) throw new NotFoundError('Bon de commande introuvable');
  return order;
}

export async function reloadOrder(context: TransactionContext, id: string): Promise<PurchaseOrder> {
  const order = await context.purchaseOrders.findById(id);
  if (!order) throw new NotFoundError('Bon de commande introuvable');
  return order;
}

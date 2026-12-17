import type { Inventory } from '@stock/shared';
import { UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { assertBin, loadStockableProduct } from '../stock/resolve/resolve-placement.js';

async function isWithinScope(
  context: TransactionContext,
  inventory: Inventory,
  locationId: string,
): Promise<boolean> {
  let current = await context.locations.findById(locationId);
  if (current && inventory.locationId === null)
    return current.warehouseId === inventory.warehouseId;
  while (current) {
    if (current.id === inventory.locationId) return true;
    current = current.parentId === null ? null : await context.locations.findById(current.parentId);
  }
  return false;
}

export async function assertCountable(
  context: TransactionContext,
  inventory: Inventory,
  productId: string,
  locationId: string,
): Promise<void> {
  await loadStockableProduct(context, productId);
  await assertBin(context, locationId);
  if (!(await isWithinScope(context, inventory, locationId))) {
    throw new UnprocessableError('Emplacement hors du périmètre de l’inventaire');
  }
}

export async function assertInventoryScope(
  context: TransactionContext,
  warehouseId: string,
  locationId: string | null,
): Promise<void> {
  if (!(await context.warehouses.findById(warehouseId))) {
    throw new UnprocessableError('Entrepôt introuvable ou archivé');
  }
  if (locationId === null) return;
  const location = await context.locations.findById(locationId);
  if (location?.warehouseId !== warehouseId) {
    throw new UnprocessableError('Emplacement introuvable, archivé ou d’un autre entrepôt');
  }
}

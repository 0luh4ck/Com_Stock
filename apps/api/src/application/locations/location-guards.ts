import type { CreateLocation, Location } from '@stock/shared';
import { findLocationViolation } from '../../domain/locations/location-rules.js';
import { ConflictError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export async function assertLocationCreatable(
  context: TransactionContext,
  data: CreateLocation,
): Promise<void> {
  if (!(await context.warehouses.findById(data.warehouseId))) {
    throw new UnprocessableError('Entrepôt introuvable ou archivé');
  }
  const parent = data.parentId === null ? null : await context.locations.findById(data.parentId);
  if (data.parentId !== null && !parent)
    throw new UnprocessableError('Emplacement parent introuvable ou archivé');
  const violation = findLocationViolation(data.type, data.warehouseId, parent);
  if (violation !== null) throw new UnprocessableError(violation);
}

export async function assertLocationArchivable(
  context: TransactionContext,
  location: Location,
): Promise<void> {
  if (await context.locations.hasActiveChildren(location.id)) {
    throw new ConflictError('Emplacement contenant encore des sous-emplacements actifs');
  }
  if (await context.locations.hasStock(location.id))
    throw new ConflictError('Emplacement encore en stock');
}

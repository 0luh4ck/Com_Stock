import type { CreateProduct, Product } from '@stock/shared';
import { ConflictError, UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export async function assertBaseUnitUsable(
  context: TransactionContext,
  data: CreateProduct,
): Promise<void> {
  if (!(await context.units.findById(data.baseUnitId))) {
    throw new UnprocessableError('Unité de base introuvable ou archivée');
  }
}

export async function assertProductArchivable(
  context: TransactionContext,
  product: Product,
): Promise<void> {
  if (await context.products.hasStock(product.id))
    throw new ConflictError('Produit encore en stock');
  if (await context.products.isComponentOfActiveKit(product.id)) {
    throw new ConflictError('Produit utilisé comme composant d’un kit actif');
  }
}

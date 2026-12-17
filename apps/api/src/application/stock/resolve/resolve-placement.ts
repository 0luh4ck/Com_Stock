import type { ProductDetail } from '@stock/shared';
import { ExactDecimal, QUANTITY_DECIMALS, type Decimal } from '../../../domain/shared/decimal.js';
import { UnprocessableError } from '../../../domain/shared/errors.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import { toBaseQuantity } from '../../../domain/catalog/unit-conversion.js';

export async function loadStockableProduct(
  context: TransactionContext,
  productId: string,
): Promise<ProductDetail> {
  const product = await context.products.findDetail(productId);
  if (!product) throw new UnprocessableError('Produit introuvable ou archivé');
  if (product.isKit) throw new UnprocessableError('Un kit n’a pas de stock propre');
  return product;
}

export async function assertBin(context: TransactionContext, locationId: string): Promise<void> {
  const location = await context.locations.findById(locationId);
  if (location?.type !== 'BIN') {
    throw new UnprocessableError('Emplacement introuvable, archivé ou qui n’est pas un bac');
  }
}

export function factorOf(product: ProductDetail, unitId: string | undefined): Decimal {
  if (unitId === undefined || unitId === product.baseUnitId) return new ExactDecimal(1);
  const packaging = product.units.find((unit) => unit.unitId === unitId);
  if (!packaging) throw new UnprocessableError('Conditionnement inconnu pour ce produit');
  return new ExactDecimal(packaging.factor);
}

export function toBaseUnits(quantity: string, factor: Decimal): Decimal {
  const base = toBaseQuantity(quantity, factor);
  if (base.decimalPlaces() > QUANTITY_DECIMALS) {
    throw new UnprocessableError('Quantité convertie non représentable en unité de base');
  }
  return base;
}

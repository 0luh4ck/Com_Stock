import { UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { InvalidRequestError } from '../../domain/shared/validation-errors.js';
import { referenceCurrencyCode } from '../stock/resolve/resolve-money.js';
import { loadStockableProduct } from '../stock/resolve/resolve-placement.js';

export async function assertSupplier(
  context: TransactionContext,
  supplierId: string,
): Promise<void> {
  const supplier = await context.parties.findById(supplierId);
  if (supplier?.type !== 'SUPPLIER') {
    throw new UnprocessableError(
      'Fournisseur introuvable, archivé ou qui n’est pas un fournisseur',
    );
  }
}

export async function resolveOrderCurrency(
  context: TransactionContext,
  requested: string | undefined,
): Promise<string> {
  const code = requested ?? (await referenceCurrencyCode(context));
  const currency = await context.currencies.findByCode(code);
  if (!currency?.isActive) throw new UnprocessableError('Devise introuvable ou inactive');
  return code;
}

export async function assertOrderLines(
  context: TransactionContext,
  lines: readonly { readonly productId: string }[],
): Promise<void> {
  const ids = lines.map((line) => line.productId);
  if (new Set(ids).size !== ids.length)
    throw new InvalidRequestError('Produit en double dans le bon');
  for (const id of ids) await loadStockableProduct(context, id);
}

import type { ProductDetail } from '@stock/shared';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createGetProductDetail(unitOfWork: UnitOfWork) {
  return (id: string): Promise<ProductDetail> =>
    unitOfWork.run(async (context) => {
      const detail = await context.products.findDetail(id);
      if (!detail) throw new NotFoundError('Produit introuvable');
      return detail;
    });
}

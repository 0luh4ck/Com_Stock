import { paginatedSchema, productSchema } from '@stock/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';
import { withQuery } from '@/lib/api/queries/query-string';

const productPageSchema = paginatedSchema(productSchema);

export type ProductSearch = {
  readonly q: string;
  readonly page: number;
  readonly pageSize: number;
};

export function productsQuery(search: ProductSearch) {
  return {
    queryKey: ['products', search],
    queryFn: () => apiRequest(withQuery('/products', search), { schema: productPageSchema }),
    placeholderData: keepPreviousData,
  };
}

export function useProducts(search: ProductSearch) {
  return useQuery(productsQuery(search));
}

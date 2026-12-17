import { useQueries } from '@tanstack/react-query';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { locationsQuery } from '@/features/locations/api/locations-api';
import { productsQuery } from '@/features/products/api/products-api';

const MIN_LENGTH = 2;
const RESULT_COUNT = 8;

export function useGlobalSearch(text: string) {
  const q = useDebouncedValue(text.trim(), 200);
  const enabled = q.length >= MIN_LENGTH;
  const [products, locations] = useQueries({
    queries: [
      { ...productsQuery({ q, page: 1, pageSize: RESULT_COUNT }), enabled },
      { ...locationsQuery({ q, page: 1, pageSize: RESULT_COUNT }), enabled },
    ],
  });
  const productItems = enabled ? (products.data?.items ?? []) : [];
  const locationItems = enabled ? (locations.data?.items ?? []) : [];
  return {
    products: productItems.map((p) => ({ id: p.id, code: p.sku, name: p.name })),
    locations: locationItems.map((l) => ({ id: l.id, code: l.code, name: l.name })),
  };
}

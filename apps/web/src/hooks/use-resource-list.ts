import type { z } from 'zod';
import { useListSearch } from '@/hooks/use-list-search';
import { usePagedList } from '@/lib/api/queries/paged-list';

export function useResourceList<Item extends z.ZodType>(
  path: string,
  itemSchema: Item,
  searchable: boolean,
) {
  const search = useListSearch();
  const { q, page, pageSize } = search;
  const params = searchable ? { q, page, pageSize } : { page, pageSize };
  return { ...search, ...usePagedList(path, itemSchema, params) };
}

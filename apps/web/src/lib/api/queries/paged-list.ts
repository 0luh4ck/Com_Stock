import { paginatedSchema } from '@stock/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { z } from 'zod';
import { apiRequest } from '../api-client';
import { withQuery, type QueryParams } from './query-string';

export function usePagedList<Item extends z.ZodType>(
  path: string,
  itemSchema: Item,
  params: QueryParams,
) {
  return useQuery({
    queryKey: [path, params],
    queryFn: () => apiRequest(withQuery(path, params), { schema: paginatedSchema(itemSchema) }),
    placeholderData: keepPreviousData,
  });
}

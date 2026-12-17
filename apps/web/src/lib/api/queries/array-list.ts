import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '../api-client';

export function useArrayList<Item extends z.ZodType>(path: string, itemSchema: Item) {
  return useQuery({
    queryKey: [path],
    queryFn: () => apiRequest(path, { schema: z.array(itemSchema) }),
  });
}

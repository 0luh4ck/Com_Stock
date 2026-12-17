import { periodSchema } from '@stock/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';

export interface ClosePeriodInput {
  readonly year: number;
  readonly month: number;
}

export function useClosePeriod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ClosePeriodInput) =>
      apiRequest('/periods/close', { method: 'POST', body, schema: periodSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/periods'] }),
  });
}

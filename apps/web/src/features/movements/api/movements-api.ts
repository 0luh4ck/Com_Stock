import { movementResultSchema } from '@stock/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';

export type MovementKind = 'receipts' | 'issues';

export function useRecordMovement(kind: MovementKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, string>) =>
      apiRequest(`/movements/${kind}`, { method: 'POST', body, schema: movementResultSchema }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      await queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}

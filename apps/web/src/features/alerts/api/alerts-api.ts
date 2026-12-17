import { alertSchema, paginatedSchema } from '@stock/shared';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';

const alertPageSchema = paginatedSchema(alertSchema);

export function useOpenAlerts() {
  return useQuery({
    queryKey: ['alerts', 'open'],
    queryFn: () => apiRequest('/alerts?status=OPEN&pageSize=20', { schema: alertPageSchema }),
  });
}

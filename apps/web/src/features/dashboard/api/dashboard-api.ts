import { dashboardSchema } from '@stock/shared';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiRequest('/dashboard', { schema: dashboardSchema }),
  });
}

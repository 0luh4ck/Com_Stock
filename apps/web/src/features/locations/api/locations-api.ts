import { locationSchema, paginatedSchema } from '@stock/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api/api-client';
import { withQuery } from '@/lib/api/queries/query-string';

const locationPageSchema = paginatedSchema(locationSchema);

export type LocationSearch = {
  readonly q: string;
  readonly page: number;
  readonly pageSize: number;
};

export function locationsQuery(search: LocationSearch) {
  return {
    queryKey: ['locations', search],
    queryFn: () => apiRequest(withQuery('/locations', search), { schema: locationPageSchema }),
    placeholderData: keepPreviousData,
  };
}

export function useLocations(search: LocationSearch) {
  return useQuery(locationsQuery(search));
}

import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api/api-client';
import { withQuery } from '@/lib/api/queries/query-string';
import { resolvePath } from './action-request';
import { toOptions } from './option-labels';
import type { FieldValues, RemoteSource } from './action-types';

const REPLY_SCHEMA = z.record(z.string(), z.unknown());

function requestPath(source: RemoteSource, path: string, q: string): string {
  if (source.dependsOn) return path;
  const search = source.searchable === false ? undefined : q;
  return withQuery(path, { pageSize: 20, ...source.query, q: search });
}

export function useRemoteOptions(source: RemoteSource, q: string, values: FieldValues) {
  const path = resolvePath(source.path, values);
  const ready = !source.dependsOn || !!values[source.dependsOn];
  const { data } = useQuery({
    queryKey: ['action-options', path, source.query, q],
    queryFn: () => apiRequest(requestPath(source, path, q), { schema: REPLY_SCHEMA }),
    enabled: ready,
  });
  return data ? toOptions(source, data) : [];
}

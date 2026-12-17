import { z } from 'zod';
import { apiRequest } from '@/lib/api/api-client';
import type { ActionSpec, FieldValues } from './action-types';

const REPLY_SCHEMA = z.unknown();

export function resolvePath(template: string, values: FieldValues): string {
  return template.replace(/:(\w+)/g, (_match, name: string) => values[name] ?? '');
}

function pick(mapping: Readonly<Record<string, string>>, values: FieldValues) {
  const entries = Object.entries(mapping).map(
    ([key, field]) => [key, values[field] ?? ''] as const,
  );
  return Object.fromEntries<string>(entries.filter(([, value]) => value !== ''));
}

export function buildBody(spec: ActionSpec, values: FieldValues): Record<string, unknown> {
  const entries = Object.entries(spec.body).map(([key, source]) => {
    if (typeof source === 'string') return [key, values[source] ?? ''] as const;
    return [key, [pick(source.array, values)]] as const;
  });
  return Object.fromEntries<unknown>(entries.filter(([, value]) => value !== ''));
}

export function sendAction(spec: ActionSpec, values: FieldValues): Promise<unknown> {
  return apiRequest(resolvePath(spec.path, values), {
    method: spec.method,
    body: buildBody(spec, values),
    schema: REPLY_SCHEMA,
  });
}

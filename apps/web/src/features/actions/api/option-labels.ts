import { z } from 'zod';
import type { RemoteSource } from './action-types';

const ITEM_SCHEMA = z.looseObject({ id: z.string() });

export interface RemoteOption {
  readonly id: string;
  readonly label: string;
}

function textOf(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

export function labelOf(template: string, item: Readonly<Record<string, unknown>>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => textOf(item[key]));
}

export function toOptions(source: RemoteSource, reply: Readonly<Record<string, unknown>>) {
  const items = z.array(ITEM_SCHEMA).safeParse(reply[source.itemsKey ?? 'items']);
  return (items.success ? items.data : []).map((item) => ({
    id: item.id,
    label: labelOf(source.label, item),
  }));
}

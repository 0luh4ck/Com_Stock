import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

export function lazyPage(load: () => Promise<ComponentType>): Pick<RouteObject, 'lazy'> {
  return { lazy: async () => ({ Component: await load() }) };
}

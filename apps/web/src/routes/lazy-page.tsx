import { lazy, Suspense, type ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';

export function lazyPage(load: () => Promise<ComponentType>): Pick<RouteObject, 'element'> {
  const Page = lazy(async () => ({ default: await load() }));
  return {
    element: (
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Page />
      </Suspense>
    ),
  };
}

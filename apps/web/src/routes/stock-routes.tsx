import type { RouteObject } from 'react-router-dom';
import { RequirePermission } from '@/components/require-permission';
import { lazyPage } from './lazy-page';

export const STOCK_ROUTES: readonly RouteObject[] = [
  { index: true, ...lazyPage(() => import('@/pages/dashboard-page').then((m) => m.DashboardPage)) },
  {
    path: 'produits',
    ...lazyPage(() => import('@/pages/stock/products-page').then((m) => m.ProductsPage)),
  },
  {
    path: 'emplacements',
    ...lazyPage(() => import('@/pages/stock/locations-page').then((m) => m.LocationsPage)),
  },
  {
    path: 'alertes',
    ...lazyPage(() => import('@/pages/stock/alerts-page').then((m) => m.AlertsPage)),
  },
  {
    path: 'inventaires',
    ...lazyPage(() => import('@/pages/resource-pages').then((m) => m.InventoriesPage)),
  },
  {
    path: 'achats',
    ...lazyPage(() => import('@/pages/resource-pages').then((m) => m.PurchaseOrdersPage)),
  },
  { path: 'tiers', ...lazyPage(() => import('@/pages/resource-pages').then((m) => m.PartiesPage)) },
  {
    element: <RequirePermission permission="STOCK_MOVE" />,
    children: [
      {
        path: 'mouvements',
        ...lazyPage(() => import('@/pages/stock/movements-page').then((m) => m.MovementsPage)),
      },
    ],
  },
];

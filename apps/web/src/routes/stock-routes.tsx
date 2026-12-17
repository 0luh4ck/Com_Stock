import type { RouteObject } from 'react-router-dom';
import { RequirePermission } from '@/components/require-permission';
import { AlertsPage } from '@/pages/stock/alerts-page';
import { DashboardPage } from '@/pages/dashboard-page';
import { LocationsPage } from '@/pages/stock/locations-page';
import { MovementsPage } from '@/pages/stock/movements-page';
import { ProductsPage } from '@/pages/stock/products-page';
import { InventoriesPage, PartiesPage, PurchaseOrdersPage } from '@/pages/resource-pages';

export const STOCK_ROUTES: readonly RouteObject[] = [
  { index: true, element: <DashboardPage /> },
  { path: 'produits', element: <ProductsPage /> },
  { path: 'emplacements', element: <LocationsPage /> },
  { path: 'alertes', element: <AlertsPage /> },
  { path: 'inventaires', element: <InventoriesPage /> },
  { path: 'achats', element: <PurchaseOrdersPage /> },
  { path: 'tiers', element: <PartiesPage /> },
  {
    element: <RequirePermission permission="STOCK_MOVE" />,
    children: [{ path: 'mouvements', element: <MovementsPage /> }],
  },
];

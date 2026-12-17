import type { RouteObject } from 'react-router-dom';
import { RequirePermission } from '@/components/require-permission';
import { lazyPage } from './lazy-page';

const periods = lazyPage(() => import('@/pages/periods-page').then((m) => m.PeriodsPage));
const settings = lazyPage(() => import('@/pages/settings-page').then((m) => m.SettingsPage));
const valuation = lazyPage(() => import('@/pages/valuation-page').then((m) => m.ValuationPage));
const importing = lazyPage(() => import('@/pages/import-page').then((m) => m.ImportPage));
const audit = lazyPage(() => import('@/pages/resource-pages').then((m) => m.AuditPage));
const users = lazyPage(() => import('@/pages/users-page').then((m) => m.UsersPage));

export const ADMIN_ROUTES: readonly RouteObject[] = [
  { path: 'periodes', ...periods },
  { path: 'parametres', ...settings },
  {
    element: <RequirePermission permission="EXPORT_REPORTS" />,
    children: [{ path: 'valorisation', ...valuation }],
  },
  {
    element: <RequirePermission permission="CATALOG_IMPORT" />,
    children: [{ path: 'import', ...importing }],
  },
  {
    element: <RequirePermission permission="AUDIT_READ" />,
    children: [{ path: 'audit', ...audit }],
  },
  {
    element: <RequirePermission permission="USER_MANAGE" />,
    children: [{ path: 'utilisateurs', ...users }],
  },
];

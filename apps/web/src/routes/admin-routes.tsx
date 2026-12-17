import type { RouteObject } from 'react-router-dom';
import { RequirePermission } from '@/components/require-permission';
import { SettingsPage } from '@/pages/settings-page';
import { ImportPage } from '@/pages/import-page';
import { PeriodsPage } from '@/pages/periods-page';
import { AuditPage } from '@/pages/resource-pages';
import { UsersPage } from '@/pages/users-page';
import { ValuationPage } from '@/pages/valuation-page';

export const ADMIN_ROUTES: readonly RouteObject[] = [
  { path: 'periodes', element: <PeriodsPage /> },
  { path: 'parametres', element: <SettingsPage /> },
  {
    element: <RequirePermission permission="EXPORT_REPORTS" />,
    children: [{ path: 'valorisation', element: <ValuationPage /> }],
  },
  {
    element: <RequirePermission permission="CATALOG_IMPORT" />,
    children: [{ path: 'import', element: <ImportPage /> }],
  },
  {
    element: <RequirePermission permission="AUDIT_READ" />,
    children: [{ path: 'audit', element: <AuditPage /> }],
  },
  {
    element: <RequirePermission permission="USER_MANAGE" />,
    children: [{ path: 'utilisateurs', element: <UsersPage /> }],
  },
];

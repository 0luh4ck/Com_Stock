import { useRoutes, type RouteObject } from 'react-router-dom';
import { ProtectedRoute } from '@/components/protected-route';
import { AppLayout } from '@/layouts/app-layout';
import { LoginPage } from '@/pages/login-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { ADMIN_ROUTES } from '@/routes/admin-routes';
import { STOCK_ROUTES } from '@/routes/stock-routes';

const ROUTES: RouteObject[] = [
  { path: '/connexion', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [{ element: <AppLayout />, children: [...STOCK_ROUTES, ...ADMIN_ROUTES] }],
  },
  { path: '*', element: <NotFoundPage /> },
];

export function AppRoutes() {
  return useRoutes(ROUTES);
}

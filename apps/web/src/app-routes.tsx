import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/protected-route';
import { AppLayout } from '@/layouts/app-layout';
import { AlertsPage } from '@/pages/alerts-page';
import { DashboardPage } from '@/pages/dashboard-page';
import { LoginPage } from '@/pages/login-page';
import { LocationsPage } from '@/pages/locations-page';
import { MovementsPage } from '@/pages/movements-page';
import { NotFoundPage } from '@/pages/not-found-page';
import { ProductsPage } from '@/pages/products-page';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="produits" element={<ProductsPage />} />
          <Route path="emplacements" element={<LocationsPage />} />
          <Route path="mouvements" element={<MovementsPage />} />
          <Route path="alertes" element={<AlertsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

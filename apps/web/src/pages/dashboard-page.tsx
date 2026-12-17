import { StatCard } from '@/components/data/stat-card';
import { useDashboard } from '@/features/dashboard/api/dashboard-api';
import { formatMoney } from '@/lib/format';

export function DashboardPage() {
  const { data, isPending, isError } = useDashboard();
  const value = data?.stockValue ? formatMoney(data.stockValue) : 'Réservé';
  return (
    <>
      <h1 className="text-2xl">Tableau de bord</h1>
      {isError && <p className="text-danger-text mt-4 text-sm">Chargement impossible.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Valeur du stock" value={value} loading={isPending} />
        <StatCard
          label="Alertes ouvertes"
          value={String(data?.openAlertCount ?? 0)}
          loading={isPending}
        />
        <StatCard label="Ruptures" value={String(data?.outOfStockCount ?? 0)} loading={isPending} />
      </div>
    </>
  );
}

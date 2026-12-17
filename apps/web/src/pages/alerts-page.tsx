import { useOpenAlerts } from '@/features/alerts/api/alerts-api';
import { AlertsList } from '@/features/alerts/components/alerts-list';

export function AlertsPage() {
  const { data } = useOpenAlerts();
  return (
    <>
      <h1 className="text-2xl">Alertes</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Quantité à l’ouverture et seuil minimal de chaque alerte ouverte.
      </p>
      <div className="mt-4">
        <AlertsList items={data?.items ?? []} />
      </div>
    </>
  );
}

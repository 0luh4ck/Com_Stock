import { ResourcePage } from '@/components/data/resource-page';
import { ClosePeriodForm } from '@/features/periods/components/close-period-form';
import { PERIODS_CONFIG } from '@/features/periods/components/periods-config';
import { useCan } from '@/hooks/use-can';

export function PeriodsPage() {
  const canClose = useCan('PERIOD_CLOSE');
  return (
    <>
      <ResourcePage config={PERIODS_CONFIG} />
      {canClose && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg">Clôturer un mois</h2>
          <ClosePeriodForm />
        </div>
      )}
    </>
  );
}

import { ActionPanel } from '@/features/actions/components/action-panel';
import { RATE_ACTIONS } from '@/features/actions/specs/admin-actions';
import { PageSection } from '@/components/page-section';
import { CurrenciesTable, SettingsTable } from '@/features/settings/components/settings-tables';

export function SettingsPage() {
  return (
    <>
      <h1 className="text-2xl">Paramètres</h1>
      <div className="mt-4 flex flex-col gap-8">
        <PageSection id="settings-title" title="Général">
          <SettingsTable />
        </PageSection>
        <PageSection id="currencies-title" title="Devises">
          <CurrenciesTable />
        </PageSection>
        <ActionPanel actions={RATE_ACTIONS} />
      </div>
    </>
  );
}

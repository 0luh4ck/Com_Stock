import { currencySchema, settingSchema } from '@stock/shared';
import { DataTable, type Column } from '@/components/data/data-table';
import { useArrayList } from '@/lib/api/queries/array-list';

type SettingRow = { readonly key: string; readonly value: string };
type CurrencyRow = {
  readonly code: string;
  readonly name: string;
  readonly decimals: number;
  readonly isReference: boolean;
};

const SETTING_LABELS = {
  'valuation.method': 'Méthode de valorisation',
  'vat.rates': 'Taux de TVA proposés',
  'currency.reference': 'Devise de référence',
} as const;

const SETTING_COLUMNS: readonly Column<SettingRow>[] = [
  { header: 'Paramètre', field: 'key', labels: SETTING_LABELS },
  { header: 'Valeur', field: 'value', kind: 'code' },
];

const CURRENCY_COLUMNS: readonly Column<CurrencyRow>[] = [
  { header: 'Code', field: 'code', kind: 'code' },
  { header: 'Nom', field: 'name' },
  { header: 'Décimales', field: 'decimals', kind: 'number' },
  { header: 'Référence', field: 'isReference' },
];

export function SettingsTable() {
  const { data } = useArrayList('/settings', settingSchema);
  const rowKey = (row: SettingRow) => row.key;
  return (
    <DataTable
      columns={SETTING_COLUMNS}
      rows={data ?? []}
      rowKey={rowKey}
      emptyText="Aucun paramètre."
    />
  );
}

export function CurrenciesTable() {
  const { data } = useArrayList('/currencies', currencySchema);
  const rowKey = (row: CurrencyRow) => row.code;
  return (
    <DataTable
      columns={CURRENCY_COLUMNS}
      rows={data ?? []}
      rowKey={rowKey}
      emptyText="Aucune devise."
    />
  );
}

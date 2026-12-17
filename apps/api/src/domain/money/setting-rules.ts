import type { SettingKey } from '@stock/shared';

const VALUATION_METHODS = ['PUMP', 'FIFO'] as const;
const MAX_VAT_RATES = 10;

function isValidVatList(value: string): boolean {
  const rates = value.split(',').map((rate) => rate.trim());
  const numeric = rates.every((rate) => /^\d{1,3}(\.\d{1,2})?$/.test(rate) && Number(rate) <= 100);
  return numeric && rates.length <= MAX_VAT_RATES && new Set(rates).size === rates.length;
}

export function findSettingViolation(key: SettingKey, value: string): string | null {
  if (key === 'currency.reference') return 'La devise de référence ne peut pas être modifiée';
  if (key === 'valuation.method') {
    return VALUATION_METHODS.some((method) => method === value)
      ? null
      : 'Méthode attendue : PUMP ou FIFO';
  }
  return isValidVatList(value)
    ? null
    : 'Liste de taux en pourcentage séparés par des virgules (0 à 100)';
}

const quantityFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
const moneyFormat = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'XOF',
  maximumFractionDigits: 0,
});

export function formatQuantity(value: string): string {
  return quantityFormat.format(Number(value));
}

export function formatMoney(value: string): string {
  return moneyFormat.format(Number(value));
}

const dateTimeFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

export function formatDateTime(value: string | null): string {
  return value === null ? '—' : dateTimeFormat.format(new Date(value));
}

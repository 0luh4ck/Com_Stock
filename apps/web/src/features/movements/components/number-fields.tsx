import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/form-field';
import type { MovementFields } from '../api/movement-form-schema';

type Form = UseFormReturn<MovementFields>;

export function QuantityField({ form }: { readonly form: Form }) {
  const error = form.formState.errors.quantity && 'Quantité strictement positive, 3 décimales.';
  const props = {
    id: 'quantity',
    label: 'Quantité',
    inputMode: 'decimal',
    className: 'font-mono',
  } as const;
  return <FormField {...props} error={error} {...form.register('quantity')} />;
}

export function UnitCostField({ form }: { readonly form: Form }) {
  const error = form.formState.errors.unitCost && 'Montant invalide.';
  const props = {
    id: 'unitCost',
    label: 'Coût unitaire',
    inputMode: 'decimal',
    className: 'font-mono',
  } as const;
  return <FormField {...props} error={error} {...form.register('unitCost')} />;
}

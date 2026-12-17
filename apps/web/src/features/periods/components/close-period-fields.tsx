import type { UseFormReturn } from 'react-hook-form';
import { FormField } from '@/components/form-field';
import type { ClosePeriodInput } from '../api/periods-api';

type Form = UseFormReturn<ClosePeriodInput>;

interface NumberFieldProps {
  readonly form: Form;
  readonly name: 'year' | 'month';
  readonly label: string;
}

function NumberField({ form, name, label }: NumberFieldProps) {
  const error = form.formState.errors[name] && 'Valeur invalide.';
  const options = { valueAsNumber: true };
  return (
    <FormField
      id={name}
      label={label}
      error={error}
      inputMode="numeric"
      className="font-mono"
      {...form.register(name, options)}
    />
  );
}

export function ClosePeriodFields({ form }: { readonly form: Form }) {
  return (
    <>
      <NumberField form={form} name="year" label="Année" />
      <NumberField form={form} name="month" label="Mois (1 à 12)" />
    </>
  );
}

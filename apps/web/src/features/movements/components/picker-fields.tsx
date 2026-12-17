import type { UseFormReturn } from 'react-hook-form';
import type { MovementFields } from '../api/movement-form-schema';
import { LocationPicker } from './location-picker';
import { ProductPicker } from './product-picker';

type Form = UseFormReturn<MovementFields>;

export function ProductField({ form }: { readonly form: Form }) {
  const select = (id: string) => {
    form.setValue('productId', id, { shouldValidate: form.formState.isSubmitted });
  };
  const error = form.formState.errors.productId && 'Sélectionnez un produit.';
  return <ProductPicker value={form.watch('productId')} onSelect={select} error={error} />;
}

export function LocationField({ form }: { readonly form: Form }) {
  const select = (id: string) => {
    form.setValue('locationId', id, { shouldValidate: form.formState.isSubmitted });
  };
  const error = form.formState.errors.locationId && 'Sélectionnez un emplacement.';
  return <LocationPicker value={form.watch('locationId')} onSelect={select} error={error} />;
}

import { Button } from '@/components/ui/button';
import type { MovementKind } from '../api/movements-api';
import { useMovementForm } from '../hooks/use-movement-form';
import { QuantityField, UnitCostField } from './number-fields';
import { LocationField, ProductField } from './picker-fields';

export function MovementForm({ kind }: { readonly kind: MovementKind }) {
  const { form, submit, failure } = useMovementForm(kind);
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="flex max-w-md flex-col gap-5">
      <ProductField form={form} />
      <LocationField form={form} />
      <QuantityField form={form} />
      {kind === 'receipts' && <UnitCostField form={form} />}
      {failure && (
        <p role="alert" className="text-danger-text text-sm">
          {failure}
        </p>
      )}
      <Button type="submit" disabled={form.formState.isSubmitting} className="h-11">
        Enregistrer
      </Button>
    </form>
  );
}

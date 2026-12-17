import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/api-error';
import { useRecordMovement, type MovementKind } from '../api/movements-api';
import { movementFormSchema, type MovementFields } from '../api/movement-form-schema';

function failureMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Opération impossible.';
}

function toBody(kind: MovementKind, fields: MovementFields): Record<string, string> {
  const { productId, locationId, quantity, unitCost } = fields;
  return kind === 'receipts'
    ? { productId, locationId, quantity, unitCost }
    : { productId, locationId, quantity };
}

const EMPTY_FIELDS: MovementFields = { productId: '', locationId: '', quantity: '', unitCost: '' };

export function useMovementForm(kind: MovementKind) {
  const form = useForm<MovementFields>({
    resolver: zodResolver(movementFormSchema(kind)),
    defaultValues: EMPTY_FIELDS,
  });
  const [failure, setFailure] = useState<string | null>(null);
  const record = useRecordMovement(kind);
  const submit = form.handleSubmit(async (fields) => {
    setFailure(null);
    try {
      await record.mutateAsync(toBody(kind, fields));
      toast.success(kind === 'receipts' ? 'Entrée enregistrée' : 'Sortie enregistrée');
      form.reset(EMPTY_FIELDS);
    } catch (error: unknown) {
      setFailure(failureMessage(error));
    }
  });
  return { form, submit, failure };
}

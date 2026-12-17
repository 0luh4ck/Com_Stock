import { zodResolver } from '@hookform/resolvers/zod';
import { closePeriodSchema } from '@stock/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ApiError } from '@/lib/api/api-error';
import { useClosePeriod, type ClosePeriodInput } from '../api/periods-api';

function useConfirmClose(pending: ClosePeriodInput | null, done: () => void) {
  const close = useClosePeriod();
  return async () => {
    if (!pending) return;
    try {
      await close.mutateAsync(pending);
      toast.success('Période clôturée');
    } catch (error: unknown) {
      toast.error(error instanceof ApiError ? error.message : 'Clôture impossible');
    }
    done();
  };
}

export function useClosePeriodForm() {
  const form = useForm<ClosePeriodInput>({ resolver: zodResolver(closePeriodSchema) });
  const [pending, setPending] = useState<ClosePeriodInput | null>(null);
  const cancel = () => {
    setPending(null);
  };
  const confirm = useConfirmClose(pending, cancel);
  const submit = form.handleSubmit((fields) => {
    setPending(fields);
  });
  return { form, submit, pending, confirm, cancel };
}

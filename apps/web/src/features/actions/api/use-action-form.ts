import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { sendAction } from './action-request';
import type { ActionSpec } from './action-types';
import { failureText } from './failure-text';
import { useFieldValues } from './use-field-values';

export function useActionForm(spec: ActionSpec) {
  const queryClient = useQueryClient();
  const { values, setValue, clear } = useFieldValues();
  const [failure, setFailure] = useState<string | null>(null);
  const mutation = useMutation({ mutationFn: () => sendAction(spec, values) });
  const submit = async () => {
    setFailure(null);
    try {
      await mutation.mutateAsync();
      toast.success(spec.success);
      clear();
      await queryClient.invalidateQueries();
    } catch (error: unknown) {
      setFailure(failureText(error));
    }
  };
  return { values, setValue, submit, failure, pending: mutation.isPending };
}

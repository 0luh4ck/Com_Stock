import { zodResolver } from '@hookform/resolvers/zod';
import { loginBodySchema } from '@stock/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { loginErrorMessage } from '../components/login-messages';
import { useSession } from './session-context';

interface Fields {
  email: string;
  password: string;
}

export function useLoginForm(onSuccess: () => void) {
  const { signIn } = useSession();
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<Fields>({ resolver: zodResolver(loginBodySchema) });
  const submit = form.handleSubmit(async ({ email, password }) => {
    setFailure(null);
    try {
      await signIn(email, password);
      onSuccess();
    } catch (error: unknown) {
      setFailure(loginErrorMessage(error));
    }
  });
  return { form, submit, failure };
}

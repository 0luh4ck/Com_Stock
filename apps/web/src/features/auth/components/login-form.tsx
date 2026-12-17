import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { useLoginForm } from '../hooks/use-login-form';

type Form = ReturnType<typeof useLoginForm>['form'];

function EmailField({ form }: { readonly form: Form }) {
  const error = form.formState.errors.email && 'Saisissez une adresse e-mail valide.';
  return (
    <FormField
      id="email"
      label="Adresse e-mail"
      type="email"
      autoComplete="username"
      error={error}
      {...form.register('email')}
    />
  );
}

function PasswordField({ form }: { readonly form: Form }) {
  const error = form.formState.errors.password && 'Saisissez votre mot de passe.';
  return (
    <FormField
      id="password"
      label="Mot de passe"
      type="password"
      autoComplete="current-password"
      error={error}
      {...form.register('password')}
    />
  );
}

export function LoginForm({ onSuccess }: { readonly onSuccess: () => void }) {
  const { form, submit, failure } = useLoginForm(onSuccess);
  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-5">
      <EmailField form={form} />
      <PasswordField form={form} />
      {failure && (
        <p role="alert" className="text-danger-text text-sm">
          {failure}
        </p>
      )}
      <Button type="submit" disabled={form.formState.isSubmitting} className="h-11">
        Se connecter
      </Button>
    </form>
  );
}

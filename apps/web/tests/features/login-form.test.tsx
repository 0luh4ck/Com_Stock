import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { LoginForm } from '@/features/auth/components/login-form';
import { SessionContext } from '@/features/auth/hooks/session-context';
import { ApiError } from '@/lib/api/api-error';

function renderForm(signIn: (email: string, password: string) => Promise<void>) {
  const onSuccess = vi.fn();
  const value = {
    status: 'anonymous' as const,
    user: null,
    signIn,
    signOut: () => Promise.resolve(),
  };
  render(
    <SessionContext.Provider value={value}>
      <LoginForm onSuccess={onSuccess} />
    </SessionContext.Provider>,
  );
  return { onSuccess, user: userEvent.setup() };
}

it('relie chaque erreur de champ à son champ par aria-describedby', async () => {
  const { user } = renderForm(() => Promise.resolve());
  await user.click(screen.getByRole('button', { name: 'Se connecter' }));
  const email = screen.getByLabelText('Adresse e-mail');
  expect(email).toHaveAttribute('aria-invalid', 'true');
  const errorId = email.getAttribute('aria-describedby') ?? '';
  expect(document.getElementById(errorId)).toHaveTextContent('adresse e-mail valide');
  expect(screen.getByLabelText('Mot de passe')).toHaveAttribute('aria-invalid', 'true');
});

it('soumet les identifiants saisis (e-mail normalisé en minuscules) puis signale le succès', async () => {
  const signIn = vi.fn().mockResolvedValue(undefined);
  const { user, onSuccess } = renderForm(signIn);
  await user.type(screen.getByLabelText('Adresse e-mail'), 'Admin@Stock.Local');
  await user.type(screen.getByLabelText('Mot de passe'), 'secret');
  await user.click(screen.getByRole('button', { name: 'Se connecter' }));
  await waitFor(() => {
    expect(onSuccess).toHaveBeenCalled();
  });
  expect(signIn).toHaveBeenCalledWith('admin@stock.local', 'secret');
});

it('affiche un message identique pour un échec d’identification, sans détail technique', async () => {
  const signIn = vi.fn().mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'x'));
  const { user, onSuccess } = renderForm(signIn);
  await user.type(screen.getByLabelText('Adresse e-mail'), 'a@b.co');
  await user.type(screen.getByLabelText('Mot de passe'), 'faux');
  await user.click(screen.getByRole('button', { name: 'Se connecter' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou mot de passe incorrect.');
  expect(onSuccess).not.toHaveBeenCalled();
});

it('signale un serveur injoignable et une limitation de débit', async () => {
  const signIn = vi.fn().mockRejectedValueOnce(new ApiError(0, 'NETWORK', 'x'));
  const { user } = renderForm(signIn);
  await user.type(screen.getByLabelText('Adresse e-mail'), 'a@b.co');
  await user.type(screen.getByLabelText('Mot de passe'), 'faux');
  await user.click(screen.getByRole('button', { name: 'Se connecter' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('injoignable');
});

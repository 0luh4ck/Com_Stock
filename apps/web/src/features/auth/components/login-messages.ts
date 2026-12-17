import { ApiError } from '@/lib/api/api-error';

const MESSAGES: Readonly<Record<string, string>> = {
  INVALID_CREDENTIALS: 'E-mail ou mot de passe incorrect.',
  RATE_LIMITED: 'Trop de tentatives. Réessayez dans une minute.',
  NETWORK: 'Le serveur est injoignable. Vérifiez qu’il est démarré.',
};

export function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return MESSAGES[error.code] ?? 'La connexion a échoué. Réessayez.';
  return 'La connexion a échoué. Réessayez.';
}

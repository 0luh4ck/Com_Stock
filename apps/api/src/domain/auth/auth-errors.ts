import { DomainError } from '../shared/errors.js';

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super('INVALID_CREDENTIALS', 'Identifiants invalides');
  }
}

export class UnauthenticatedError extends DomainError {
  constructor() {
    super('UNAUTHENTICATED', 'Authentification requise');
  }
}

export class SessionExpiredError extends DomainError {
  constructor() {
    super('SESSION_EXPIRED', 'Session expirée, reconnexion nécessaire');
  }
}

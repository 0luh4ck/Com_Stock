import { DomainError } from './errors.js';

export class InvalidRequestError extends DomainError {
  constructor(message: string) {
    super('VALIDATION_ERROR', message);
  }
}

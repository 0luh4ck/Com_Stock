import type { ErrorCode } from '@stock/shared';

export class DomainError extends Error {
  readonly code: ErrorCode;
  readonly details: readonly unknown[];

  constructor(code: ErrorCode, message: string, details: readonly unknown[] = []) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string) {
    super('NOT_FOUND', message);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string) {
    super('CONFLICT', message);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message: string) {
    super('FORBIDDEN', message);
  }
}

export class UnprocessableError extends DomainError {
  constructor(message: string) {
    super('UNPROCESSABLE', message);
  }
}

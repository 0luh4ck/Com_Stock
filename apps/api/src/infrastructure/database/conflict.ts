import { ConflictError } from '../../domain/shared/errors.js';
import { Prisma } from '../generated/prisma/client.js';

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export async function withConflictMapping<Result>(
  operation: () => Promise<Result>,
  message: string,
): Promise<Result> {
  try {
    return await operation();
  } catch (error: unknown) {
    if (isUniqueViolation(error)) throw new ConflictError(message);
    throw error;
  }
}

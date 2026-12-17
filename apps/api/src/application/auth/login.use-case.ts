import { InvalidCredentialsError } from '../../domain/auth/auth-errors.js';
import { isLocked } from '../../domain/auth/login-policy.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { AuthDependencies } from './auth-dependencies.js';
import { recordFailure, recordSuccess } from './login-attempts.js';
import type { LoginResult } from './login-result.js';

export interface LoginInput {
  readonly email: string;
  readonly password: string;
  readonly ipAddress: string | null;
}

type Attempt = { readonly kind: 'ok'; readonly result: LoginResult } | { readonly kind: 'failed' };

async function attemptLogin(
  context: TransactionContext,
  dependencies: AuthDependencies,
  input: LoginInput,
): Promise<Attempt> {
  const user = await context.users.findByEmail(input.email);
  const hash = user?.passwordHash ?? dependencies.dummyPasswordHash;
  const passwordValid = await dependencies.passwordHasher.verify(hash, input.password);
  const locked = user !== null && isLocked(user, dependencies.clock.now());
  if (user === null || !passwordValid || !user.isActive || locked) {
    await recordFailure(context, dependencies, input, user);
    return { kind: 'failed' };
  }
  return { kind: 'ok', result: await recordSuccess(context, dependencies, user, input.ipAddress) };
}

export function createLoginUseCase(dependencies: AuthDependencies) {
  return async (input: LoginInput): Promise<LoginResult> => {
    const attempt = await dependencies.unitOfWork.run((context) =>
      attemptLogin(context, dependencies, input),
    );
    if (attempt.kind === 'failed') throw new InvalidCredentialsError();
    return attempt.result;
  };
}

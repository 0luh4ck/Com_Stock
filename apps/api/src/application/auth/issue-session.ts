import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { User } from '../../domain/users/user.js';
import type { AuthDependencies, SessionTokens } from './auth-dependencies.js';

const DAY_IN_MILLISECONDS = 86_400_000;

async function storeRefreshToken(
  context: TransactionContext,
  dependencies: AuthDependencies,
  ownership: { readonly userId: string; readonly familyId: string },
): Promise<{ readonly raw: string; readonly expiresAt: Date }> {
  const refresh = dependencies.tokenGenerator.generate();
  const lifetime = dependencies.refreshTtlDays * DAY_IN_MILLISECONDS;
  const expiresAt = new Date(dependencies.clock.now().getTime() + lifetime);
  await context.refreshTokens.create({ ...ownership, tokenHash: refresh.hash, expiresAt });
  return { raw: refresh.raw, expiresAt };
}

export async function issueSession(
  context: TransactionContext,
  dependencies: AuthDependencies,
  user: User,
  familyId: string,
): Promise<SessionTokens> {
  const refresh = await storeRefreshToken(context, dependencies, { userId: user.id, familyId });
  const access = await dependencies.accessTokens.issue({ userId: user.id, role: user.role });
  return {
    accessToken: access.token,
    expiresInSeconds: access.expiresInSeconds,
    refreshToken: refresh.raw,
    refreshExpiresAt: refresh.expiresAt,
  };
}

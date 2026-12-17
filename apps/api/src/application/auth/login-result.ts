import type { LoginResponse } from '@stock/shared';
import type { User } from '../../domain/users/user.js';
import { toPublicUser } from '../users/user-view.js';
import type { SessionTokens } from './auth-dependencies.js';

export interface LoginResult {
  readonly body: LoginResponse;
  readonly session: SessionTokens;
}

export function toLoginResult(user: User, session: SessionTokens): LoginResult {
  const { accessToken, expiresInSeconds } = session;
  return { body: { accessToken, expiresInSeconds, user: toPublicUser(user) }, session };
}

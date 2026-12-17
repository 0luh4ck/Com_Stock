import type { PublicUser, UserListQuery } from '@stock/shared';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import { toPublicUser } from './user-view.js';

export interface UserPageView {
  readonly items: PublicUser[];
  readonly total: number;
}

export function createGetUserUseCase(unitOfWork: UnitOfWork) {
  return (id: string): Promise<PublicUser> =>
    unitOfWork.run(async (context) => {
      const user = await context.users.findById(id);
      if (!user) throw new NotFoundError('Utilisateur introuvable');
      return toPublicUser(user);
    });
}

export function createListUsersUseCase(unitOfWork: UnitOfWork) {
  return (query: UserListQuery): Promise<UserPageView> =>
    unitOfWork.run(async (context) => {
      const page = await context.users.list(query);
      return { items: page.items.map(toPublicUser), total: page.total };
    });
}

import type { UserListQuery } from '@stock/shared';
import type { UserPage } from '../../../domain/users/user-ports.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';

export function emailEquals(email: string): Prisma.UserWhereInput {
  return { email: { equals: email, mode: 'insensitive' } };
}

function orderByFor(query: UserListQuery): Prisma.UserOrderByWithRelationInput[] {
  const { order } = query;
  switch (query.sortBy) {
    case 'email':
      return [{ email: order }, { id: order }];
    case 'displayName':
      return [{ displayName: order }, { id: order }];
    case 'createdAt':
      return [{ createdAt: order }, { id: order }];
  }
}

export async function listUsers(db: DatabaseClient, query: UserListQuery): Promise<UserPage> {
  const where: Prisma.UserWhereInput = {
    deletedAt: null,
    ...(query.role ? { role: query.role } : {}),
  };
  const skip = (query.page - 1) * query.pageSize;
  const [items, total] = await Promise.all([
    db.user.findMany({ where, orderBy: orderByFor(query), skip, take: query.pageSize }),
    db.user.count({ where }),
  ]);
  return { items, total };
}

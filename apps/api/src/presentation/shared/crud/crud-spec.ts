import type { Permission } from '@stock/shared';
import type { preHandlerAsyncHookHandler } from 'fastify';
import type { z } from 'zod';
import type { Actor } from '../../../application/shared/actor.js';
import type { Page } from '../../../domain/shared/entity-store.js';

export interface PageQuery {
  readonly page: number;
  readonly pageSize: number;
}

export interface CrudSpec<Entity, Create, Patch, Query extends PageQuery> {
  readonly path: string;
  readonly tag: string;
  readonly authenticate: preHandlerAsyncHookHandler;
  readonly readPermission: Permission;
  readonly writePermission: Permission;
  readonly schemas: {
    readonly entity: z.ZodType;
    readonly detail?: z.ZodType;
    readonly create: z.ZodType<Create>;
    readonly update: z.ZodType<Patch>;
    readonly listQuery: z.ZodType<Query>;
  };
  readonly useCases: {
    get(id: string): Promise<unknown>;
    list(query: Query): Promise<Page<Entity>>;
    create(data: Create, actor: Actor): Promise<Entity>;
    update(id: string, patch: Patch, actor: Actor): Promise<Entity>;
    archive(id: string, actor: Actor): Promise<void>;
  };
}

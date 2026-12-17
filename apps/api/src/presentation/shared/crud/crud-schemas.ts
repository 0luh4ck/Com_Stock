import { idParamSchema, paginatedSchema } from '@stock/shared';
import { BEARER_SECURITY, ERROR_RESPONSES, NO_CONTENT_RESPONSES } from '../error-responses.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';

type Spec<Entity, Create, Patch, Query extends PageQuery> = CrudSpec<Entity, Create, Patch, Query>;

export function listSchema<E, C, P, Q extends PageQuery>(spec: Spec<E, C, P, Q>) {
  const response = { 200: paginatedSchema(spec.schemas.entity), ...ERROR_RESPONSES };
  const base = { tags: [spec.tag], security: BEARER_SECURITY };
  return { ...base, querystring: spec.schemas.listQuery, response };
}

export function getSchema<E, C, P, Q extends PageQuery>(spec: Spec<E, C, P, Q>) {
  const response = { 200: spec.schemas.detail ?? spec.schemas.entity, ...ERROR_RESPONSES };
  return { tags: [spec.tag], security: BEARER_SECURITY, params: idParamSchema, response };
}

export function createSchema<E, C, P, Q extends PageQuery>(spec: Spec<E, C, P, Q>) {
  const response = { 201: spec.schemas.entity, ...ERROR_RESPONSES };
  return { tags: [spec.tag], security: BEARER_SECURITY, body: spec.schemas.create, response };
}

export function updateSchema<E, C, P, Q extends PageQuery>(spec: Spec<E, C, P, Q>) {
  const response = { 200: spec.schemas.entity, ...ERROR_RESPONSES };
  const base = { tags: [spec.tag], security: BEARER_SECURITY, params: idParamSchema };
  return { ...base, body: spec.schemas.update, response };
}

export function archiveSchema<E, C, P, Q extends PageQuery>(spec: Spec<E, C, P, Q>) {
  const response = NO_CONTENT_RESPONSES;
  return { tags: [spec.tag], security: BEARER_SECURITY, params: idParamSchema, response };
}

import {
  settingKeyParamSchema,
  settingSchema,
  updateSettingSchema,
  type SettingKey,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const base = { tags: ['settings'], security: BEARER_SECURITY };

export function registerListSettingsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route({
    method: 'GET',
    url: '/settings',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: { ...base, response: { 200: z.array(settingSchema), ...ERROR_RESPONSES } },
    handler: () => services.settings.list(),
  });
}

export function registerUpdateSettingRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { key: SettingKey }; Body: { value: string } }>({
    method: 'PUT',
    url: '/settings/:key',
    preHandler: [services.authenticate, requirePermission('SETTINGS_WRITE')],
    schema: {
      ...base,
      params: settingKeyParamSchema,
      body: updateSettingSchema,
      response: { 200: settingSchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.settings.update(request.params.key, request.body.value, authenticatedActor(request)),
  });
}

import { movementResultSchema, type MovementResult } from '@stock/shared';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { z } from 'zod';
import type { Actor } from '../../application/shared/actor.js';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export type MovementRegistration = (app: FastifyInstance, services: RouteServices) => void;

const RESPONSE = { 201: movementResultSchema, ...ERROR_RESPONSES };

type Execute<Body> = (
  services: RouteServices,
) => (input: Body, actor: Actor) => Promise<MovementResult>;

function movementHandler<Body>(
  services: RouteServices,
  body: z.ZodType<Body>,
  execute: Execute<Body>,
) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const input = body.parse(request.body);
    const result = await execute(services)(input, authenticatedActor(request));
    return reply.code(201).send(result);
  };
}

export function movementRoute<Body>(
  url: string,
  body: z.ZodType<Body>,
  execute: Execute<Body>,
): MovementRegistration {
  return (app, services) => {
    app.route({
      method: 'POST',
      url,
      preHandler: [services.authenticate, requirePermission('STOCK_MOVE')],
      schema: { tags: ['movements'], security: BEARER_SECURITY, body, response: RESPONSE },
      handler: movementHandler(services, body, execute),
    });
  };
}

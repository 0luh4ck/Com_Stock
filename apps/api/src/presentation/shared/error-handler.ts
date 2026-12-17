import type { FastifyInstance } from 'fastify';
import { toHttpError } from './http-error.js';

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    const http = toHttpError(error);
    if (http.status >= 500) request.log.error({ err: error }, 'erreur non gérée');
    return reply
      .code(http.status)
      .send({ error: { code: http.code, message: http.message, details: http.details } });
  });
  app.setNotFoundHandler((_request, reply) =>
    reply
      .code(404)
      .send({ error: { code: 'NOT_FOUND', message: 'Ressource introuvable', details: [] } }),
  );
}

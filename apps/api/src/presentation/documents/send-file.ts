import type { FastifyReply } from 'fastify';
import type { DocumentFile } from '../../domain/documents/document-model.js';

export function sendFile(reply: FastifyReply, file: DocumentFile): FastifyReply {
  return reply
    .header('Content-Type', file.contentType)
    .header('Content-Disposition', `attachment; filename="${file.fileName}"`)
    .header('Cache-Control', 'no-store')
    .send(Buffer.from(file.content));
}

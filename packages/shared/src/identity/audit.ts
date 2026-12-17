import { z } from 'zod';
import { paginationShape } from '../common/pagination.js';

export const auditLogSchema = z.object({
  id: z.uuid(),
  occurredAt: z.iso.datetime(),
  actorId: z.uuid().nullable(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string().nullable(),
  before: z.unknown(),
  after: z.unknown(),
  ipAddress: z.string().nullable(),
});

export const auditListQuerySchema = z.strictObject({
  ...paginationShape,
  entityType: z.string().min(1).max(60).optional(),
  actorId: z.uuid().optional(),
  action: z.string().min(1).max(60).optional(),
});

export type AuditListQuery = z.infer<typeof auditListQuerySchema>;

import type { AuditListQuery } from '@stock/shared';
import type { AuditPage } from '../../../domain/audit/audit-ports.js';
import type { Json } from '../../../domain/shared/json.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { parseJson } from '../json.js';

function auditWhere(query: AuditListQuery): Prisma.AuditLogWhereInput {
  return {
    ...(query.entityType ? { entityType: query.entityType } : {}),
    ...(query.actorId ? { actorId: query.actorId } : {}),
    ...(query.action ? { action: query.action } : {}),
  };
}

function toOptionalJson(value: unknown): Json | null {
  return value === null ? null : parseJson(value);
}

export async function listAuditLogs(db: DatabaseClient, query: AuditListQuery): Promise<AuditPage> {
  const where = auditWhere(query);
  const orderBy = [{ occurredAt: 'desc' }, { id: 'desc' }] as const;
  const skip = (query.page - 1) * query.pageSize;
  const [rows, total] = await Promise.all([
    db.auditLog.findMany({ where, orderBy: [...orderBy], skip, take: query.pageSize }),
    db.auditLog.count({ where }),
  ]);
  const items = rows.map((row) => ({
    ...row,
    before: toOptionalJson(row.before),
    after: toOptionalJson(row.after),
  }));
  return { items, total };
}

import type { AuditRepository } from '../../../domain/audit/audit-ports.js';
import type { Json } from '../../../domain/shared/json.js';
import { Prisma } from '../../generated/prisma/client.js';
import { listAuditLogs } from './audit-list.query.js';
import type { DatabaseClient } from '../database-client.js';

function toJsonInput(value: Json | null): Prisma.InputJsonValue | typeof Prisma.DbNull {
  return value === null ? Prisma.DbNull : value;
}

export function createAuditRepository(db: DatabaseClient): AuditRepository {
  return {
    record: async (entry) => {
      const data = { ...entry, before: toJsonInput(entry.before), after: toJsonInput(entry.after) };
      await db.auditLog.create({ data });
    },
    list: (query) => listAuditLogs(db, query),
  };
}

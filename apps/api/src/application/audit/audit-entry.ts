import type { AuditEntry } from '../../domain/audit/audit-ports.js';
import type { Json } from '../../domain/shared/json.js';

export interface AuditParams {
  readonly action: string;
  readonly entityType: string;
  readonly actorId: string | null;
  readonly ipAddress: string | null;
  readonly entityId?: string | null;
  readonly before?: Json | null;
  readonly after?: Json | null;
}

export function buildAuditEntry(params: AuditParams): AuditEntry {
  return {
    actorId: params.actorId,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId ?? null,
    before: params.before ?? null,
    after: params.after ?? null,
    ipAddress: params.ipAddress,
  };
}

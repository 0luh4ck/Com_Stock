import type { AuditListQuery } from '@stock/shared';
import type { Json } from '../shared/json.js';

export interface AuditEntry {
  readonly actorId: string | null;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string | null;
  readonly before: Json | null;
  readonly after: Json | null;
  readonly ipAddress: string | null;
}

export interface AuditRecord extends AuditEntry {
  readonly id: string;
  readonly occurredAt: Date;
}

export interface AuditPage {
  readonly items: readonly AuditRecord[];
  readonly total: number;
}

export interface AuditRepository {
  record(entry: AuditEntry): Promise<void>;
  list(query: AuditListQuery): Promise<AuditPage>;
}

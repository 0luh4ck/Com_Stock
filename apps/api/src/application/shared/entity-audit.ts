import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { buildAuditEntry } from '../audit/audit-entry.js';
import type { Json } from '../../domain/shared/json.js';
import type { Actor } from './actor.js';

export interface AuditChange {
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly before?: Json | null;
  readonly after?: Json | null;
}

export async function recordChange(
  context: TransactionContext,
  actor: Actor,
  change: AuditChange,
): Promise<void> {
  await context.audit.record(
    buildAuditEntry({ ...change, actorId: actor.userId, ipAddress: actor.ipAddress }),
  );
}

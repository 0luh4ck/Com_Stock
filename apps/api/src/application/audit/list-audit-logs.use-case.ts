import type { AuditListQuery } from '@stock/shared';
import type { AuditPage } from '../../domain/audit/audit-ports.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createListAuditLogsUseCase(unitOfWork: UnitOfWork) {
  return (query: AuditListQuery): Promise<AuditPage> =>
    unitOfWork.run((context) => context.audit.list(query));
}

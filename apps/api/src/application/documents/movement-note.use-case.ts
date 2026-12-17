import type { DocumentFormat } from '@stock/shared';
import type { DocumentFile } from '../../domain/documents/document-model.js';
import { buildMovementNote } from '../../domain/documents/movement-notes.js';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { DocumentDeps } from './document-deps.js';

const KINDS = {
  RECEIPT: { type: 'IN', prefix: 'bon-de-reception' },
  DELIVERY: { type: 'OUT', prefix: 'bon-de-livraison' },
} as const;

export function createMovementNote(deps: DocumentDeps, kind: keyof typeof KINDS) {
  const { type, prefix } = KINDS[kind];
  return async (groupReference: string, format: DocumentFormat): Promise<DocumentFile> => {
    const lines = await deps.unitOfWork.run((context) =>
      context.documents.movementLines(groupReference, type),
    );
    if (lines.length === 0) throw new NotFoundError('Aucun mouvement pour cette référence');
    const table = buildMovementNote(kind, groupReference, lines);
    return deps.tables.render(table, format, `${prefix}-${groupReference}`);
  };
}

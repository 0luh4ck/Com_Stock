import type { LabelType } from '@stock/shared';
import type { DocumentFile } from '../../domain/documents/document-model.js';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { DocumentDeps } from './document-deps.js';

export function createProductLabel(deps: DocumentDeps) {
  return async (id: string, type: LabelType): Promise<DocumentFile> => {
    const subject = await deps.unitOfWork.run((context) => context.documents.productLabel(id));
    if (!subject) throw new NotFoundError('Produit introuvable');
    return deps.labels.render(subject, type);
  };
}

export function createLocationLabel(deps: DocumentDeps) {
  return async (id: string, type: LabelType): Promise<DocumentFile> => {
    const subject = await deps.unitOfWork.run((context) => context.documents.locationLabel(id));
    if (!subject) throw new NotFoundError('Emplacement introuvable');
    return deps.labels.render(subject, type);
  };
}

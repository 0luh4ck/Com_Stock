import type { LabelRenderer, TableRenderer } from '../../domain/documents/document-ports.js';
import type { EntityDeps } from '../shared/entity-deps.js';

export interface DocumentDeps extends EntityDeps {
  readonly tables: TableRenderer;
  readonly labels: LabelRenderer;
}

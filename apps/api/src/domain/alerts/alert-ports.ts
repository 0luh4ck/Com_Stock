import type { Alert, AlertListQuery } from '@stock/shared';
import type { Decimal } from '../shared/decimal.js';
import type { Page } from '../shared/entity-store.js';
import type { LevelKey } from '../stock/stock-ports.js';

export interface NewAlert extends LevelKey {
  readonly threshold: string;
  readonly quantity: string;
  readonly openedAt: Date;
}

export interface AlertStore {
  thresholdOf(key: LevelKey): Promise<Decimal>;
  findOpen(key: LevelKey): Promise<Alert | null>;
  open(alert: NewAlert): Promise<Alert>;
  resolve(id: string, resolvedAt: Date): Promise<Alert>;
  list(query: AlertListQuery): Promise<Page<Alert>>;
}

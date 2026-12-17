import type { PurchaseOrder, PurchaseOrderListQuery, PurchaseOrderStatus } from '@stock/shared';
import type { Page } from '../shared/entity-store.js';

export interface NewOrderLine {
  readonly productId: string;
  readonly quantity: string;
  readonly unitCost: string;
}

export interface NewPurchaseOrder {
  readonly number: string;
  readonly supplierId: string;
  readonly currencyCode: string;
  readonly expectedAt: string | null;
  readonly createdById: string;
  readonly lines: readonly NewOrderLine[];
}

export interface PurchaseOrderStore {
  create(data: NewPurchaseOrder): Promise<PurchaseOrder>;
  findById(id: string): Promise<PurchaseOrder | null>;
  lock(id: string): Promise<void>;
  list(query: PurchaseOrderListQuery): Promise<Page<PurchaseOrder>>;
  replaceLines(id: string, lines: readonly NewOrderLine[]): Promise<void>;
  setExpectedAt(id: string, expectedAt: string | null): Promise<void>;
  setStatus(id: string, status: PurchaseOrderStatus, orderedAt: Date | null): Promise<void>;
  addReceived(lineId: string, quantity: string): Promise<void>;
}

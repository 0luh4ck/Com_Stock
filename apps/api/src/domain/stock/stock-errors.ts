import { DomainError } from '../shared/errors.js';

export class StockInsufficientError extends DomainError {
  constructor(productId: string, locationId: string, available: string, requested: string) {
    super('STOCK_INSUFFICIENT', 'Stock insuffisant', [
      { productId, locationId, available, requested },
    ]);
  }
}

export class PeriodClosedError extends DomainError {
  constructor(year: number, month: number) {
    super(
      'PERIOD_CLOSED',
      `La période ${String(year)}-${String(month).padStart(2, '0')} est clôturée`,
    );
  }
}

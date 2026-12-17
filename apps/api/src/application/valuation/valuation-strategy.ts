import type { Decimal } from '../../domain/shared/decimal.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';

export interface Receipt {
  readonly productId: string;
  readonly movementId: string;
  readonly quantity: Decimal;
  readonly unitCost: Decimal;
  readonly receivedAt: Date;
}

export interface ValuationStrategy {
  receive(context: TransactionContext, receipt: Receipt): Promise<void>;
  issue(context: TransactionContext, productId: string, quantity: Decimal): Promise<Decimal>;
  peek(context: TransactionContext, productId: string, quantity: Decimal): Promise<Decimal>;
}

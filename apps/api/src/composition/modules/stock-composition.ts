import { randomUUID } from 'node:crypto';
import { createRecordKitIssue } from '../../application/stock/use-cases/kit-issue-use-case.js';
import {
  createRecordIssue,
  createRecordSupplierReturn,
} from '../../application/stock/use-cases/issue-use-cases.js';
import {
  createListMovements,
  createListStockLevels,
} from '../../application/stock/use-cases/read-use-cases.js';
import {
  createRecordCustomerReturn,
  createRecordReceipt,
} from '../../application/stock/use-cases/receipt-use-cases.js';
import { createRecordTransfer } from '../../application/stock/use-cases/transfer-use-case.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface StockServices {
  readonly recordReceipt: ReturnType<typeof createRecordReceipt>;
  readonly recordIssue: ReturnType<typeof createRecordIssue>;
  readonly recordTransfer: ReturnType<typeof createRecordTransfer>;
  readonly recordSupplierReturn: ReturnType<typeof createRecordSupplierReturn>;
  readonly recordCustomerReturn: ReturnType<typeof createRecordCustomerReturn>;
  readonly recordKitIssue: ReturnType<typeof createRecordKitIssue>;
  readonly listMovements: ReturnType<typeof createListMovements>;
  readonly listStockLevels: ReturnType<typeof createListStockLevels>;
}

export function createStockServices(base: EntityDeps): StockServices {
  const deps = { ...base, newId: randomUUID };
  return {
    recordReceipt: createRecordReceipt(deps),
    recordIssue: createRecordIssue(deps),
    recordTransfer: createRecordTransfer(deps),
    recordSupplierReturn: createRecordSupplierReturn(deps),
    recordCustomerReturn: createRecordCustomerReturn(deps),
    recordKitIssue: createRecordKitIssue(deps),
    listMovements: createListMovements(base.unitOfWork),
    listStockLevels: createListStockLevels(base.unitOfWork),
  };
}

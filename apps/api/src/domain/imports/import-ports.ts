import type { CreateProduct } from '@stock/shared';

export interface ProductImportStore {
  unitIdsByCode(): Promise<ReadonlyMap<string, string>>;
  existingSkus(skus: readonly string[]): Promise<readonly string[]>;
  insertProducts(products: readonly CreateProduct[]): Promise<void>;
}

export interface SpreadsheetReader {
  read(bytes: Uint8Array): Promise<string[][]>;
}

import type { Product, ProductDetail } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';

export const PRODUCT_SELECT = {
  id: true,
  sku: true,
  name: true,
  barcode: true,
  baseUnitId: true,
  isKit: true,
  minStock: true,
  vatRate: true,
} satisfies Prisma.ProductSelect;

export const PRODUCT_DETAIL_SELECT = {
  ...PRODUCT_SELECT,
  units: {
    select: { unitId: true, factor: true, unit: { select: { code: true } } },
    orderBy: { unit: { code: 'asc' } },
  },
  kitComponents: {
    select: { componentId: true, quantity: true, component: { select: { sku: true, name: true } } },
    orderBy: { component: { sku: 'asc' } },
  },
} satisfies Prisma.ProductSelect;

type ProductRow = Prisma.ProductGetPayload<{ select: typeof PRODUCT_SELECT }>;
type ProductDetailRow = Prisma.ProductGetPayload<{ select: typeof PRODUCT_DETAIL_SELECT }>;

export function toProduct(row: ProductRow): Product {
  return { ...row, minStock: row.minStock.toString(), vatRate: row.vatRate.toString() };
}

export function toProductDetail(row: ProductDetailRow): ProductDetail {
  const { units, kitComponents, ...product } = row;
  return {
    ...toProduct(product),
    units: units.map((entry) => ({
      unitId: entry.unitId,
      code: entry.unit.code,
      factor: entry.factor.toString(),
    })),
    components: kitComponents.map((entry) => ({
      componentId: entry.componentId,
      sku: entry.component.sku,
      name: entry.component.name,
      quantity: entry.quantity.toString(),
    })),
  };
}

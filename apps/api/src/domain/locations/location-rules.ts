import type { LocationType } from '@stock/shared';

const PARENT_TYPE: Readonly<Record<LocationType, LocationType | null>> = {
  ZONE: null,
  AISLE: 'ZONE',
  BIN: 'AISLE',
};

export interface ParentCandidate {
  readonly type: LocationType;
  readonly warehouseId: string;
}

export function findLocationViolation(
  type: LocationType,
  warehouseId: string,
  parent: ParentCandidate | null,
): string | null {
  const expected = PARENT_TYPE[type];
  if (expected === null) return parent === null ? null : 'Une zone ne peut pas avoir de parent';
  if (parent === null)
    return `Un emplacement de type ${type} doit avoir un parent de type ${expected}`;
  if (parent.type !== expected)
    return `Le parent d'un emplacement de type ${type} doit être de type ${expected}`;
  return parent.warehouseId === warehouseId ? null : 'Le parent doit appartenir au même entrepôt';
}

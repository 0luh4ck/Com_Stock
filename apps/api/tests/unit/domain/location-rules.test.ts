import { expect, it } from 'vitest';
import { findLocationViolation } from '../../../src/domain/locations/location-rules.js';
import { findSettingViolation } from '../../../src/domain/money/setting-rules.js';

const zone = { type: 'ZONE', warehouseId: 'w1' } as const;
const aisle = { type: 'AISLE', warehouseId: 'w1' } as const;

it('accepte la hiérarchie zone, allée, bac', () => {
  expect(findLocationViolation('ZONE', 'w1', null)).toBeNull();
  expect(findLocationViolation('AISLE', 'w1', zone)).toBeNull();
  expect(findLocationViolation('BIN', 'w1', aisle)).toBeNull();
});

it('refuse un parent absent, de mauvais type ou d’un autre entrepôt', () => {
  expect(findLocationViolation('BIN', 'w1', null)).not.toBeNull();
  expect(findLocationViolation('BIN', 'w1', zone)).not.toBeNull();
  expect(findLocationViolation('AISLE', 'w2', zone)).not.toBeNull();
  expect(findLocationViolation('ZONE', 'w1', zone)).not.toBeNull();
});

it('valide la méthode de valorisation et la liste de TVA', () => {
  expect(findSettingViolation('valuation.method', 'FIFO')).toBeNull();
  expect(findSettingViolation('valuation.method', 'fifo')).not.toBeNull();
  expect(findSettingViolation('vat.rates', '0,18')).toBeNull();
  expect(findSettingViolation('vat.rates', '0,0')).not.toBeNull();
  expect(findSettingViolation('vat.rates', '150')).not.toBeNull();
  expect(findSettingViolation('currency.reference', 'EUR')).not.toBeNull();
});

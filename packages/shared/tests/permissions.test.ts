import { expect, it } from 'vitest';
import { hasPermission, type Permission } from '../src/access/permissions.js';
import { ROLES, type Role } from '../src/access/roles.js';

const MATRIX: ReadonlyArray<readonly [Permission, Record<Role, boolean>]> = [
  ['CATALOG_READ', { ADMIN: true, MANAGER: true, STOREKEEPER: true, AUDITOR: true }],
  ['CATALOG_WRITE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['LOCATION_WRITE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['STOCK_MOVE', { ADMIN: true, MANAGER: true, STOREKEEPER: true, AUDITOR: false }],
  ['INVENTORY_CREATE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['INVENTORY_COUNT', { ADMIN: true, MANAGER: true, STOREKEEPER: true, AUDITOR: false }],
  ['INVENTORY_VALIDATE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['PURCHASE_WRITE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['PURCHASE_RECEIVE', { ADMIN: true, MANAGER: true, STOREKEEPER: true, AUDITOR: false }],
  ['REPORT_READ', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: true }],
  ['EXPORT_REPORTS', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: true }],
  ['EXPORT_DOCUMENTS', { ADMIN: true, MANAGER: true, STOREKEEPER: true, AUDITOR: true }],
  ['EXCHANGE_RATE_WRITE', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
  ['SETTINGS_WRITE', { ADMIN: true, MANAGER: false, STOREKEEPER: false, AUDITOR: false }],
  ['PERIOD_CLOSE', { ADMIN: true, MANAGER: false, STOREKEEPER: false, AUDITOR: false }],
  ['USER_MANAGE', { ADMIN: true, MANAGER: false, STOREKEEPER: false, AUDITOR: false }],
  ['AUDIT_READ', { ADMIN: true, MANAGER: false, STOREKEEPER: false, AUDITOR: true }],
  ['CATALOG_IMPORT', { ADMIN: true, MANAGER: true, STOREKEEPER: false, AUDITOR: false }],
];

it.each(MATRIX)('applique la matrice C.5 pour %s', (permission, expected) => {
  for (const role of ROLES) {
    expect(hasPermission(role, permission), `${role} ${permission}`).toBe(expected[role]);
  }
});

it('couvre chaque permission déclarée par la matrice de test', () => {
  expect(MATRIX).toHaveLength(18);
});

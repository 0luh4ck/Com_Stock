import type { Role } from './roles.js';

export const PERMISSIONS = [
  'CATALOG_READ',
  'CATALOG_WRITE',
  'CATALOG_IMPORT',
  'LOCATION_WRITE',
  'STOCK_MOVE',
  'INVENTORY_CREATE',
  'INVENTORY_COUNT',
  'INVENTORY_VALIDATE',
  'PURCHASE_WRITE',
  'PURCHASE_RECEIVE',
  'REPORT_READ',
  'EXPORT_REPORTS',
  'EXPORT_DOCUMENTS',
  'EXCHANGE_RATE_WRITE',
  'SETTINGS_WRITE',
  'PERIOD_CLOSE',
  'USER_MANAGE',
  'AUDIT_READ',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const MANAGER_PERMISSIONS = PERMISSIONS.filter(
  (permission) =>
    !['SETTINGS_WRITE', 'PERIOD_CLOSE', 'USER_MANAGE', 'AUDIT_READ'].includes(permission),
);

export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  ADMIN: PERMISSIONS,
  MANAGER: MANAGER_PERMISSIONS,
  STOREKEEPER: [
    'CATALOG_READ',
    'STOCK_MOVE',
    'INVENTORY_COUNT',
    'PURCHASE_RECEIVE',
    'EXPORT_DOCUMENTS',
  ],
  AUDITOR: ['CATALOG_READ', 'REPORT_READ', 'EXPORT_REPORTS', 'EXPORT_DOCUMENTS', 'AUDIT_READ'],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

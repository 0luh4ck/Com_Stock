export const ROLES = ['ADMIN', 'MANAGER', 'STOREKEEPER', 'AUDITOR'] as const;

export type Role = (typeof ROLES)[number];

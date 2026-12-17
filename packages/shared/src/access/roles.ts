export const ROLES = ['ADMIN', 'MANAGER', 'STOREKEEPER', 'AUDITOR'] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Readonly<Record<Role, string>> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Gestionnaire de stock',
  STOREKEEPER: 'Magasinier',
  AUDITOR: 'Auditeur',
};

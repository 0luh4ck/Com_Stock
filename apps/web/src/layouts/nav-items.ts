import type { Permission } from '@stock/shared';
import { LayoutDashboard, type LucideIcon } from 'lucide-react';

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly permission: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, permission: 'CATALOG_READ' },
];

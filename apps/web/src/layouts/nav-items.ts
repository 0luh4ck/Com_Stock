import type { Permission } from '@stock/shared';
import {
  ArrowLeftRight,
  Bell,
  Boxes,
  LayoutDashboard,
  MapPin,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly permission: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, permission: 'CATALOG_READ' },
  { to: '/produits', label: 'Produits', icon: Boxes, permission: 'CATALOG_READ' },
  { to: '/emplacements', label: 'Emplacements', icon: MapPin, permission: 'CATALOG_READ' },
  { to: '/mouvements', label: 'Mouvements', icon: ArrowLeftRight, permission: 'STOCK_MOVE' },
  { to: '/alertes', label: 'Alertes', icon: Bell, permission: 'CATALOG_READ' },
];

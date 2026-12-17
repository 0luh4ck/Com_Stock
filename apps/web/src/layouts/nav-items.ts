import type { Permission } from '@stock/shared';
import {
  ArrowLeftRight,
  Bell,
  Boxes,
  CalendarCheck,
  ClipboardList,
  FileBarChart,
  FileUp,
  History,
  LayoutDashboard,
  MapPin,
  Settings,
  ShoppingCart,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly permission: Permission;
}

const READ: Permission = 'CATALOG_READ';

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, permission: READ },
  { to: '/produits', label: 'Produits', icon: Boxes, permission: READ },
  { to: '/emplacements', label: 'Emplacements', icon: MapPin, permission: READ },
  { to: '/mouvements', label: 'Mouvements', icon: ArrowLeftRight, permission: 'STOCK_MOVE' },
  { to: '/inventaires', label: 'Inventaires', icon: ClipboardList, permission: READ },
  { to: '/achats', label: 'Achats', icon: ShoppingCart, permission: READ },
  { to: '/tiers', label: 'Tiers', icon: UsersRound, permission: READ },
  { to: '/valorisation', label: 'Valorisation', icon: FileBarChart, permission: 'EXPORT_REPORTS' },
  { to: '/import', label: 'Import', icon: FileUp, permission: 'CATALOG_IMPORT' },
  { to: '/alertes', label: 'Alertes', icon: Bell, permission: READ },
  { to: '/periodes', label: 'Périodes', icon: CalendarCheck, permission: READ },
  { to: '/audit', label: 'Journal d’audit', icon: History, permission: 'AUDIT_READ' },
  { to: '/utilisateurs', label: 'Utilisateurs', icon: Users, permission: 'USER_MANAGE' },
  { to: '/parametres', label: 'Paramètres', icon: Settings, permission: READ },
];

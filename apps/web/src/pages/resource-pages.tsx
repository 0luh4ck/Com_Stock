import { ResourcePage } from '@/components/data/resource-page';
import { AUDIT_CONFIG } from '@/features/audit/components/audit-config';
import { INVENTORY_CONFIG } from '@/features/inventory/components/inventory-config';
import { PARTIES_CONFIG } from '@/features/parties/components/parties-config';
import { PURCHASING_CONFIG } from '@/features/purchasing/components/purchasing-config';

export function InventoriesPage() {
  return <ResourcePage config={INVENTORY_CONFIG} />;
}

export function PurchaseOrdersPage() {
  return <ResourcePage config={PURCHASING_CONFIG} />;
}

export function PartiesPage() {
  return <ResourcePage config={PARTIES_CONFIG} />;
}

export function AuditPage() {
  return <ResourcePage config={AUDIT_CONFIG} />;
}

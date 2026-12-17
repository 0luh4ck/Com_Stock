import type { Inventory } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';

async function freezeWarehouse(db: DatabaseClient, inventory: Inventory): Promise<number> {
  return db.$executeRaw`
    INSERT INTO inventory_lines (id, session_id, product_id, location_id, theoretical_quantity)
    SELECT gen_random_uuid(), ${inventory.id}::uuid, level.product_id, level.location_id, level.quantity
    FROM stock_levels level
    JOIN locations location ON location.id = level.location_id
    WHERE location.warehouse_id = ${inventory.warehouseId}::uuid
      AND location.type = 'BIN' AND location.deleted_at IS NULL`;
}

async function freezeSubtree(db: DatabaseClient, inventory: Inventory): Promise<number> {
  return db.$executeRaw`
    WITH RECURSIVE tree AS (
      SELECT id FROM locations WHERE id = ${inventory.locationId}::uuid
      UNION ALL
      SELECT child.id FROM locations child JOIN tree ON child.parent_id = tree.id
        WHERE child.deleted_at IS NULL
    )
    INSERT INTO inventory_lines (id, session_id, product_id, location_id, theoretical_quantity)
    SELECT gen_random_uuid(), ${inventory.id}::uuid, level.product_id, level.location_id, level.quantity
    FROM stock_levels level
    JOIN locations location ON location.id = level.location_id
    WHERE level.location_id IN (SELECT id FROM tree) AND location.type = 'BIN'`;
}

export function freezeInventory(db: DatabaseClient, inventory: Inventory): Promise<number> {
  return inventory.locationId === null
    ? freezeWarehouse(db, inventory)
    : freezeSubtree(db, inventory);
}

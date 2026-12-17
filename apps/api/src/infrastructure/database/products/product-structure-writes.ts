import type { ComponentInput, ProductUnitInput } from '../../../domain/catalog/catalog-ports.js';
import type { DatabaseClient } from '../database-client.js';

export function createProductStructureWrites(db: DatabaseClient) {
  return {
    replaceUnits: async (productId: string, units: readonly ProductUnitInput[]) => {
      await db.productUnit.deleteMany({ where: { productId } });
      await db.productUnit.createMany({ data: units.map((unit) => ({ productId, ...unit })) });
    },
    replaceComponents: async (kitId: string, components: readonly ComponentInput[]) => {
      await db.bomComponent.deleteMany({ where: { kitId } });
      await db.bomComponent.createMany({
        data: components.map((component) => ({ kitId, ...component })),
      });
    },
  };
}

import { createGetProductDetail } from '../../application/catalog/get-product-detail.js';
import { createPartyUseCases } from '../../application/catalog/party-use-cases.js';
import { createProductUseCases } from '../../application/catalog/product-use-cases.js';
import { createSetComponents } from '../../application/catalog/set-components.js';
import { createSetProductUnits } from '../../application/catalog/set-product-units.js';
import { createUnitUseCases } from '../../application/catalog/unit-use-cases.js';
import { createLocationUseCases } from '../../application/locations/location-use-cases.js';
import { createWarehouseUseCases } from '../../application/locations/warehouse-use-cases.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface CatalogServices {
  readonly units: ReturnType<typeof createUnitUseCases>;
  readonly products: ReturnType<typeof createProductUseCases>;
  readonly parties: ReturnType<typeof createPartyUseCases>;
  readonly warehouses: ReturnType<typeof createWarehouseUseCases>;
  readonly locations: ReturnType<typeof createLocationUseCases>;
  readonly getProductDetail: ReturnType<typeof createGetProductDetail>;
  readonly setProductUnits: ReturnType<typeof createSetProductUnits>;
  readonly setComponents: ReturnType<typeof createSetComponents>;
}

export function createCatalogServices(deps: EntityDeps): CatalogServices {
  return {
    units: createUnitUseCases(deps),
    products: createProductUseCases(deps),
    parties: createPartyUseCases(deps),
    warehouses: createWarehouseUseCases(deps),
    locations: createLocationUseCases(deps),
    getProductDetail: createGetProductDetail(deps.unitOfWork),
    setProductUnits: createSetProductUnits(deps),
    setComponents: createSetComponents(deps),
  };
}

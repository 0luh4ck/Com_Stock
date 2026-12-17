import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerUpdateCurrencyRoute } from './currency-update.route.js';
import { registerCreateCurrencyRoute, registerListCurrenciesRoute } from './currency.routes.js';
import { registerEffectiveRateRoute } from './exchange-rate-effective.route.js';
import {
  registerCreateExchangeRateRoute,
  registerListExchangeRatesRoute,
} from './exchange-rate.routes.js';
import { registerListSettingsRoute, registerUpdateSettingRoute } from './setting.routes.js';

export function registerMoneyRoutes(app: FastifyInstance, services: RouteServices): void {
  registerListCurrenciesRoute(app, services);
  registerCreateCurrencyRoute(app, services);
  registerUpdateCurrencyRoute(app, services);
  registerListExchangeRatesRoute(app, services);
  registerEffectiveRateRoute(app, services);
  registerCreateExchangeRateRoute(app, services);
  registerListSettingsRoute(app, services);
  registerUpdateSettingRoute(app, services);
}

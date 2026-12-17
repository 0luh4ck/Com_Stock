import {
  customerReturnInputSchema,
  issueInputSchema,
  kitIssueInputSchema,
  receiptInputSchema,
  supplierReturnInputSchema,
  transferInputSchema,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { movementRoute, type MovementRegistration } from './movement-route.js';

const REGISTRATIONS: readonly MovementRegistration[] = [
  movementRoute('/movements/receipts', receiptInputSchema, (s) => s.recordReceipt),
  movementRoute('/movements/issues', issueInputSchema, (s) => s.recordIssue),
  movementRoute('/movements/transfers', transferInputSchema, (s) => s.recordTransfer),
  movementRoute(
    '/movements/supplier-returns',
    supplierReturnInputSchema,
    (s) => s.recordSupplierReturn,
  ),
  movementRoute(
    '/movements/customer-returns',
    customerReturnInputSchema,
    (s) => s.recordCustomerReturn,
  ),
  movementRoute('/movements/kit-issues', kitIssueInputSchema, (s) => s.recordKitIssue),
];

export function registerMovementWriteRoutes(app: FastifyInstance, services: RouteServices): void {
  for (const register of REGISTRATIONS) register(app, services);
}

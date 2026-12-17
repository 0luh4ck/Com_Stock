import type { AlertEvent } from '@stock/shared';

export interface EventPublisher {
  publish(event: AlertEvent): void;
}

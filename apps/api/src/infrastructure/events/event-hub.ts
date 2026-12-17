import type { AlertEvent } from '@stock/shared';
import type { EventPublisher } from '../../domain/shared/event-publisher.js';

export type EventListener = (event: AlertEvent) => void;

export interface EventHub extends EventPublisher {
  subscribe(listener: EventListener): () => void;
}

export function createEventHub(): EventHub {
  const listeners = new Set<EventListener>();
  return {
    publish: (event) => {
      for (const listener of listeners) listener(event);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

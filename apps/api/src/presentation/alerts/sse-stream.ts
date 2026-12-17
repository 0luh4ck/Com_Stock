import type { AlertEvent } from '@stock/shared';
import type { FastifyReply } from 'fastify';
import type { EventHub } from '../../infrastructure/events/event-hub.js';

const SSE_HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
} as const;

export function formatEvent(event: AlertEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event.alert)}\n\n`;
}

export function openStream(
  reply: FastifyReply,
  hub: EventHub,
  heartbeatMilliseconds: number,
): () => void {
  reply.hijack();
  const response = reply.raw;
  response.writeHead(200, SSE_HEADERS);
  response.write(': connected\n\n');
  const unsubscribe = hub.subscribe((event) => response.write(formatEvent(event)));
  const timer = setInterval(() => response.write(': heartbeat\n\n'), heartbeatMilliseconds);
  const close = (): void => {
    clearInterval(timer);
    unsubscribe();
    if (!response.writableEnded) response.end();
  };
  response.on('close', close);
  return close;
}

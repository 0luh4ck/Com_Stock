import { beforeAll, expect, it } from 'vitest';
import { issue, receive } from '../stock/support/stock-actions.js';
import { seedWorld } from '../stock/support/stock-setup.js';
import { useTestApp } from '../support/use-test-app.js';
import { setMinimum } from './support/alert-actions.js';
import { openEventStream } from './support/sse-client.js';

const context = useTestApp({ SSE_HEARTBEAT_MILLISECONDS: '50' });

let baseUrl = '';

beforeAll(async () => {
  baseUrl = await context().app.listen({ port: 0, host: '127.0.0.1' });
});

it('diffuse ALERT_OPENED puis ALERT_RESOLVED aux clients connectés', async () => {
  const world = await seedWorld(context());
  await setMinimum(context(), world, '5');
  await receive(context(), world, '10', '100');
  const stream = await openEventStream(baseUrl, world.session.accessToken);
  expect(stream.response.headers.get('content-type')).toContain('text/event-stream');
  await issue(context(), world, '6');
  expect(await stream.readUntil('event: ALERT_OPENED', 3000)).toContain('event: ALERT_OPENED');
  await receive(context(), world, '10', '100');
  expect(await stream.readUntil('event: ALERT_RESOLVED', 3000)).toContain('event: ALERT_RESOLVED');
  await stream.close();
});

it('envoie un heartbeat périodique', async () => {
  const world = await seedWorld(context());
  const stream = await openEventStream(baseUrl, world.session.accessToken);
  expect(await stream.readUntil(': heartbeat', 3000)).toContain(': heartbeat');
  await stream.close();
});

it('rejette un jeton invalide (401) sur le flux', async () => {
  const stream = await openEventStream(baseUrl, 'jeton-invalide');
  expect(stream.response.status).toBe(401);
  await stream.close();
});

import { alertSchema, type Alert } from '@stock/shared';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { API_BASE } from '@/lib/api/http-client';
import { getAccessToken } from '@/lib/api/token-store';

export type AlertEventType = 'ALERT_OPENED' | 'ALERT_RESOLVED';

export interface AlertStreamHandlers {
  readonly onAlert: (type: AlertEventType, alert: Alert) => void;
}

function isAlertEventType(value: string | undefined): value is AlertEventType {
  return value === 'ALERT_OPENED' || value === 'ALERT_RESOLVED';
}

export function openAlertStream(handlers: AlertStreamHandlers, signal: AbortSignal): void {
  const token = getAccessToken();
  if (!token) return;
  void fetchEventSource(`${API_BASE}/events`, {
    signal,
    headers: { Authorization: `Bearer ${token}` },
    openWhenHidden: true,
    onmessage: (message) => {
      if (!isAlertEventType(message.event)) return;
      handlers.onAlert(message.event, alertSchema.parse(JSON.parse(message.data)));
    },
  });
}

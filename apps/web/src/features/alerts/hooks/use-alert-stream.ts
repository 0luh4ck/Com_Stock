import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { openAlertStream } from './alert-stream';

export function useAlertStream(enabled: boolean): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    openAlertStream(
      {
        onAlert: (type) => {
          if (type === 'ALERT_OPENED') toast.warning('Stock sous le seuil minimal');
          void queryClient.invalidateQueries({ queryKey: ['alerts'] });
          void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
      },
      controller.signal,
    );
    return () => {
      controller.abort();
    };
  }, [enabled, queryClient]);
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { SessionProvider } from '@/features/auth/hooks/session-provider';
import { ThemeProvider } from '@/lib/theme/theme-provider';
import { AppRoutes } from './app-routes';

export function App() {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <AppRoutes />
          <Toaster />
        </SessionProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

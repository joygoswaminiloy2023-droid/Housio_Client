/* =========================================
   LUXE AI REAL ESTATE - APP PROVIDERS
   ========================================= */

'use client';

import { QueryClient, QueryClientProvider as QCProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { SessionProvider } from 'next-auth/react';
import { useState } from 'react';

export function QueryClientProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            retry: 1,
          },
        },
      })
  );

  return (
    <SessionProvider>
      <QCProvider client={queryClient}>
        {children}
        <ReactQueryDevtools initialIsOpen={false} />
      </QCProvider>
    </SessionProvider>
  );
}
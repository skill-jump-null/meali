import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/styles/global.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiGet } from '@/api/request';
import App from './App';

// Global QueryClient with default fetcher.
// Usage: useQuery(['/api/users/profile']) or useQuery(['/api/rooms', { page:1, size:10 }])
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: async ({ queryKey, signal }) => {
        if (!Array.isArray(queryKey) || typeof queryKey[0] !== 'string') {
          throw new Error('첫 번째 queryKey 요소로 endpoint 문자열이 필요합니다.');
        }
        const [endpoint, params] = queryKey as [string, Record<string, any>?];
        let finalEndpoint = endpoint;
        if (params && typeof params === 'object') {
          const search = new URLSearchParams();
          for (const [k, v] of Object.entries(params)) {
            if (v === undefined || v === null) continue;
            search.append(k, String(v));
          }
          const qs = search.toString();
          if (qs) finalEndpoint += (finalEndpoint.includes('?') ? '&' : '?') + qs;
        }
        return apiGet(finalEndpoint, { signal });
      },
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);

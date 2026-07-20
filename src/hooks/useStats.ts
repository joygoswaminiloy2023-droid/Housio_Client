/* =========================================
   LUXE AI REAL ESTATE - STATS HOOK
   ========================================= */

import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/lib/services/api';

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => statsApi.getPublic(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
/* =========================================
   LUXE AI REAL ESTATE - AUTH HOOK
   ========================================= */

import { useAuth as useAuthContext } from '@/components/shared/AuthContext';

export function useAuth() {
  return useAuthContext();
}
/* =========================================
   LUXE AI REAL ESTATE - AUTH CONTEXT
   ========================================= */

'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import { authApi } from '@/lib/services/api';
import type { User, LoginCredentials, RegisterData } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  hasRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_REFRESH_INTERVAL = 14 * 60 * 1000; // 14 minutes

// Helper: where should this user land after login/register/route-protection?
function getRedirectPath(user: User): string {
  if (user.role === 'ADMIN') return '/dashboard/admin';
  if (user.role === 'VENDOR') {
    return user.vendorStatus === 'APPROVED' ? '/dashboard/vendor' : '/dashboard/vendor-pending';
  }
  return '/dashboard/user';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [googleSyncing, setGoogleSyncing] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const isPublicPath = useCallback(() => {
    const publicPaths = ['/', '/login', '/register', '/properties'];
    return publicPaths.some(path => pathname === path || pathname.startsWith(path));
  }, [pathname]);

  // Initialize auth from localStorage (normal JWT login)
  useEffect(() => {
    const initAuth = async () => {
      if (typeof window === 'undefined') { setLoading(false); return; }
      const token = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user');
      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error('Failed to parse stored user:', error);
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  // Sync a Google/NextAuth session to a real backend user + JWT.
  useEffect(() => {
    const syncGoogleUser = async () => {
      if (status !== 'authenticated' || !session?.user?.email) return;
      if (typeof window === 'undefined') return;

      const existingToken = localStorage.getItem('accessToken');

      if (existingToken) {
        try {
          await authApi.getProfile();
          return;
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
        }
      }

      setGoogleSyncing(true);
      try {
        const response = await authApi.googleLogin({
          email: session.user.email,
          fullName: session.user.name || session.user.email.split('@')[0],
          avatar: session.user.image || undefined,
        });

        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));
        setUser(response.user);
      } catch (error) {
        console.error('Google user sync failed:', error);
      } finally {
        setGoogleSyncing(false);
      }
    };

    syncGoogleUser();
  }, [status, session]);

  // Token refresh interval
  useEffect(() => {
    if (!user || typeof window === 'undefined') return;
    const refreshInterval = setInterval(async () => {
      const storedRefreshToken = localStorage.getItem('refreshToken');
      if (storedRefreshToken) {
        try {
          await refreshToken();
        } catch (error) {
          console.error('Token refresh failed:', error);
          await logout();
        }
      }
    }, TOKEN_REFRESH_INTERVAL);
    return () => clearInterval(refreshInterval);
  }, [user]);

  // Route protection — waits for both JWT init AND Google sync to settle
  useEffect(() => {
    const stillResolving = loading || status === 'loading' || googleSyncing || isAuthenticating;
    if (!stillResolving && typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      const isPublic = isPublicPath();

      if (!token && !isPublic && !pathname.startsWith('/dashboard')) {
        router.push('/login');
      } else if (token && (pathname === '/login' || pathname === '/register')) {
        if (user) router.push(getRedirectPath(user));
      } else if (
        token &&
        user?.role === 'VENDOR' &&
        user.vendorStatus !== 'APPROVED' &&
        pathname.startsWith('/dashboard/vendor') &&
        pathname !== '/dashboard/vendor-pending'
      ) {
        // A pending/rejected vendor trying to reach real vendor pages
        // gets bounced to the waiting room, no matter how they got here.
        router.push('/dashboard/vendor-pending');
      }
    }
  }, [loading, status, googleSyncing, pathname, router, isPublicPath, user, isAuthenticating]);

  const login = async (credentials: LoginCredentials) => {
    try {
      setIsAuthenticating(true);
      const response = await authApi.login(credentials);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      setUser(response.user);
      setTimeout(() => {
        setIsAuthenticating(false);
        router.push(getRedirectPath(response.user));
      }, 100);
    } catch (error) {
      console.error('Login failed:', error);
      setIsAuthenticating(false);
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setIsAuthenticating(true);
      const response = await authApi.register(data);
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', response.accessToken);
        localStorage.setItem('refreshToken', response.refreshToken);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      setUser(response.user);
      setTimeout(() => {
        setIsAuthenticating(false);
        router.push(getRedirectPath(response.user));
      }, 100);
    } catch (error) {
      console.error('Registration failed:', error);
      setIsAuthenticating(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
    try {
      await signOut({ callbackUrl: '/login' });
    } catch (error) {
      console.error('NextAuth logout failed:', error);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
    setUser(null);
    router.push('/');
  };

  const googleLogin = async () => {
    try {
      await signIn('google', { callbackUrl: '/dashboard/user' });
    } catch (error: any) {
      console.error('Google login failed:', error);
      throw new Error(error.message || 'Google login failed');
    }
  };

  const refreshToken = async () => {
    if (typeof window === 'undefined') throw new Error('Cannot refresh token on server');
    const storedRefreshToken = localStorage.getItem('refreshToken');
    if (!storedRefreshToken) throw new Error('No refresh token available');
    try {
      const response = await authApi.refreshToken(storedRefreshToken);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    } catch (error) {
      console.error('Token refresh failed:', error);
      throw error;
    }
  };

  // Re-fetches the current user from the backend (e.g. /api/auth/profile)
  // and syncs it into both state and localStorage. Used anywhere we need
  // fresh user data without forcing a logout/login — e.g. the vendor
  // pending-approval page polling to see if an admin has approved them.
  const refreshUser = async (): Promise<User | null> => {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    try {
      const response = await authApi.getProfile();
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      return response.user;
    } catch (error) {
      console.error('Failed to refresh user:', error);
      return null;
    }
  };

  const hasRole = (roles: string[]): boolean => (user ? roles.includes(user.role) : false);

  const value: AuthContextType = {
    user,
    loading: loading || status === 'loading' || googleSyncing || (status === 'authenticated' && !user),
    isAuthenticated: !!user,
    login,
    register,
    googleLogin,
    logout,
    refreshToken,
    refreshUser,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  allowedRoles?: string[]
) {
  return function AuthenticatedComponent(props: P) {
    const { user, loading, hasRole } = useAuth();
    const router = useRouter();

    const isPendingVendor = !!user && user.role === 'VENDOR' && user.vendorStatus !== 'APPROVED';

    useEffect(() => {
      if (!loading) {
        if (!user) {
          router.push('/login');
        } else if (isPendingVendor) {
          router.push('/dashboard/vendor-pending');
        } else if (allowedRoles && !hasRole(allowedRoles)) {
          router.push('/dashboard/user');
        }
      }
    }, [user, loading, hasRole, router, isPendingVendor]);

    if (loading) return <div>Loading...</div>;
    if (!user) return null;
    if (isPendingVendor) return null;
    if (allowedRoles && !hasRole(allowedRoles)) return null;

    return <Component {...props} />;
  };
}
/* =========================================
   LUXE AI REAL ESTATE - API SERVICE
   ========================================= */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/* ---- Token refresh handling ---- */
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken =
      typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) throw new Error('refresh failed');

      const data = await res.json();
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      return data.accessToken as string;
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function fetchJSON<T>(
  path: string,
  options?: RequestInit,
  _retried = false
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (res.status === 401 && !_retried) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return fetchJSON<T>(path, options, true);
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/login?expired=1';
    }
    throw new Error('Session expired. Please log in again.');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function fetchFormData<T>(
  path: string,
  data: FormData,
  method: string = 'POST',
  _retried = false
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: data,
  });

  if (res.status === 401 && !_retried) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return fetchFormData<T>(path, data, method, true);
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/login?expired=1';
    }
    throw new Error('Session expired. Please log in again.');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }

  return res.json();
}

/* ---- Properties ---- */
export const propertiesApi = {
  getAll: (params?: {
    status?: string;
    type?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined) qs.append(k, String(v));
      });
    }
    const query = qs.toString() ? `?${qs.toString()}` : '';
    return fetchJSON<{ success: boolean; properties: any[]; total: number; page: number; totalPages: number }>(
      `/api/properties${query}`
    );
  },

  getById: (id: string) =>
    fetchJSON<{ success: boolean; property: any }>(`/api/properties/${id}`),

  getMine: (status?: string) => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return fetchJSON<any[]>(`/api/properties/vendor/mine${query}`);
  },

  create: (data: FormData) =>
    fetchFormData<{ success: boolean; property: any }>('/api/properties', data, 'POST'),

  createJSON: (data: any) =>
    fetchJSON<{ success: boolean; property: any }>('/api/properties', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<any>) =>
    fetchJSON<{ success: boolean; property: any }>(`/api/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchJSON<{ success: boolean; message: string }>(`/api/properties/${id}`, {
      method: 'DELETE',
    }),

  approve: (id: string, status: 'APPROVED' | 'REJECTED') =>
    fetchJSON<{ success: boolean; property: any }>(`/api/properties/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  toggleSave: (id: string) =>
    fetchJSON<{ success: boolean; message: string; isSaved: boolean }>(
      `/api/properties/${id}/save`,
      { method: 'POST' }
    ),

  getSaved: () =>
    fetchJSON<{ success: boolean; properties: any[] }>('/api/properties/saved'),
};

/* ---- Stripe Payments ---- */
export const stripeApi = {
  createCheckoutSession: (propertyId: string) =>
    fetchJSON<{
      clientSecret: string;
      transactionId: string;
      paymentIntentId: string;
    }>('/api/stripe/create-checkout', {
      method: 'POST',
      body: JSON.stringify({ propertyId }),
    }),

  confirmPayment: (paymentIntentId: string) =>
    fetchJSON<{ success: boolean; alreadyProcessed?: boolean; transaction: any }>(
      '/api/stripe/confirm-payment',
      {
        method: 'POST',
        body: JSON.stringify({ paymentIntentId }),
      }
    ),

  getTransactions: () => fetchJSON<any[]>('/api/stripe/transactions'),

  approveTransaction: (id: string) =>
    fetchJSON<{ success: boolean; transaction: any }>(`/api/stripe/transactions/${id}/approve`, {
      method: 'PATCH',
    }),

  rejectTransaction: (id: string) =>
    fetchJSON<{ success: boolean; transaction: any }>(`/api/stripe/transactions/${id}/reject`, {
      method: 'PATCH',
    }),
};

/* ---- Public Stats ---- */
export const statsApi = {
  getPublic: () =>
    fetchJSON<{ success: boolean; stats: any }>('/api/dashboard'),
};

/* ---- Auth ---- */
export const authApi = {
  register: (data: { email: string; password: string; fullName: string; role: string; avatar?: string }) =>
    fetchJSON<{ user: any; accessToken: string; refreshToken: string }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(data) }
    ),

  login: (data: { email: string; password: string }) =>
    fetchJSON<{ user: any; accessToken: string; refreshToken: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(data) }
    ),

  googleLogin: (data: { email: string; fullName: string; avatar?: string }) =>
    fetchJSON<{ user: any; accessToken: string; refreshToken: string }>(
      '/api/auth/google',
      { method: 'POST', body: JSON.stringify(data) }
    ),

  getProfile: () => fetchJSON<{ user: any }>('/api/auth/profile'),

  refreshToken: (refreshToken: string) =>
    fetchJSON<{ accessToken: string; refreshToken: string }>('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  logout: () =>
    fetchJSON<{ success: boolean; message: string }>('/api/auth/logout', {
      method: 'POST',
    }),
};

/* ---- Dashboard ---- */
export const dashboardApi = {
  getStats: () => fetchJSON<any>('/api/dashboard/stats'),
  getVendorStats: () => fetchJSON<any>('/api/dashboard/vendor-stats'),
  getRevenueChart: () =>
    fetchJSON<{ _id: { year: number; month: number }; total: number; count: number }[]>(
      '/api/dashboard/revenue-chart'
    ),
  getSalesBreakdown: () =>
    fetchJSON<{
      success: boolean;
      paymentMethods: { method: string; count: number; total: number }[];
      topVendors: { vendorId: string; vendorName: string; revenue: number; deals: number }[];
    }>('/api/dashboard/sales-breakdown'),
};

/* ---- Users ---- */
export const usersApi = {
  getAll: () => fetchJSON<{ success: boolean; users: any[] }>('/api/users'),

  getPendingVendors: () =>
    fetchJSON<{ success: boolean; vendors: any[] }>('/api/users/vendors/pending'),

  approveVendor: (id: string, status: 'APPROVED' | 'REJECTED') =>
    fetchJSON<{ success: boolean; user: any }>(`/api/users/${id}/approve-vendor`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  blockUser: (id: string, durationHours?: number) =>
    fetchJSON<{ success: boolean; message: string; user: any }>(`/api/users/${id}/block`, {
      method: 'PATCH',
      body: JSON.stringify({ durationHours }),
    }),

  unblockUser: (id: string) =>
    fetchJSON<{ success: boolean; message: string }>(`/api/users/${id}/unblock`, {
      method: 'PATCH',
    }),

  deleteUser: (id: string) =>
    fetchJSON<{ success: boolean; message: string }>(`/api/users/${id}`, {
      method: 'DELETE',
    }),
};

/* ---- Transactions ---- */
export const transactionsApi = {
  getAll: () => fetchJSON<{ success: boolean; transactions: any[] }>('/api/transactions'),
};

/* ---- Reviews ---- */
export const reviewsApi = {
  getByProperty: (propertyId: string) =>
    fetchJSON<any[]>(`/api/reviews/property/${propertyId}`),

  getRecent: (limit: number = 6) =>
    fetchJSON<{ success: boolean; reviews: any[] }>(`/api/reviews/recent?limit=${limit}`),

  checkEligibility: (propertyId: string) =>
    fetchJSON<{ eligible: boolean; reason?: string }>(
      `/api/reviews/eligibility/${propertyId}`
    ),

  create: (data: { propertyId: string; rating: number; comment: string }) =>
    fetchJSON<{ success: boolean; review: any }>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchJSON<{ success: boolean; message: string }>(`/api/reviews/${id}`, {
      method: 'DELETE',
    }),
};
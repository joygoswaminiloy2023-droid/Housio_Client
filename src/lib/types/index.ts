/* =========================================
   LUXE AI REAL ESTATE - TYPE DEFINITIONS
   ========================================= */

export interface User {
  _id: string;
  email: string;
  fullName: string;
  role: 'USER' | 'VENDOR' | 'ADMIN';
  vendorStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  isBanned: boolean;
  googleId?: string;
  avatar?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}
export interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  propertyType: 'APARTMENT' | 'HOUSE' | 'CONDO' | 'TOWNHOUSE' | 'COMMERCIAL';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SOLD';
  images: string[];
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  amenities: string[];
  features: {
    parking?: boolean;
    pool?: boolean;
    gym?: boolean;
    garden?: boolean;
    furnished?: boolean;
    security?: boolean;
  };
  averageRating?: number;
  totalReviews?: number;
  vendorId: string;
  createdAt: string;
  updatedAt: string;
  isSaved?: boolean;
}

export interface PlatformStats {
  totalProperties: number;
  approvedProperties: number;
  totalUsers: number;
  totalRevenue: number;
  totalTransactions: number;
  uniqueCities: number;
}

export interface DashboardStats {
  totalProperties: number;
  pendingApprovals: number;
  totalUsers: number;
  totalRevenue: number;
  recentActivity: Array<{
    type: string;
    message: string;
    timestamp: string;
  }>;
}

export interface Review {
  _id: string;
  propertyId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Transaction {
  _id: string;
  propertyId: string;
  buyerId: string;
  vendorId: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  stripePaymentIntentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role: 'USER' | 'VENDOR';
  avatar?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PropertyFilters {
  status?: string;
  type?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface PropertyListResponse {
  success: boolean;
  properties: Property[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PropertyResponse {
  success: boolean;
  property: Property;
}

export interface StatsResponse {
  success: boolean;
  stats: PlatformStats;
}
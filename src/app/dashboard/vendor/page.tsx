/* =========================================
   LUXE AI REAL ESTATE - VENDOR DASHBOARD

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally -- same core fix as every
     other dashboard page: "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8".
   - Stats grid: "md:grid-cols-4" jumped from 1 to 4 columns. Added
     "grid-cols-2 md:grid-cols-4" so phones get 2x2, tightened
     padding/font sizes on mobile.
   - Pending-approval card action row ("flex items-start justify-between
     gap-4 flex-wrap") already wraps reasonably on narrow screens via
     flex-wrap -- left as-is, just made buttons full-width on mobile.
   - Quick Actions and My Properties grids already had responsive
     breakpoints (sm:grid-cols-2 lg:grid-cols-3) -- left those as-is,
     only tightened outer gaps/padding to match the rest of the page.
   ========================================= */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { useTransactions, useApproveTransaction, useRejectTransaction } from '@/hooks/usePayments';
import { useVendorStats } from '@/hooks/useDashboard';
import { useVendorProperties } from '@/hooks/useProperties';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import { formatPrice } from '@/lib/utils';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Home,
  DollarSign,
  Star,
  Loader2,
  MapPin,
} from 'lucide-react';

const PROPERTY_STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
  SOLD: 'bg-gray-200 text-gray-600',
};

const PROPERTY_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending Review',
  APPROVED: 'Live',
  REJECTED: 'Rejected',
  SOLD: 'Sold',
};

const VendorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: transactionsData, isLoading: isLoadingTransactions } = useTransactions();
  const { data: statsData, isLoading: isLoadingStats } = useVendorStats();
  const { data: propertiesData, isLoading: isLoadingProperties } = useVendorProperties();
  const approveTransaction = useApproveTransaction();
  const rejectTransaction = useRejectTransaction();
  const [actingOnId, setActingOnId] = useState<string | null>(null);

  const transactions = Array.isArray(transactionsData) ? transactionsData : [];
  const pendingApprovals = transactions.filter((t: any) => t.status === 'PENDING_APPROVAL');
  const completedSales = transactions.filter((t: any) => t.status === 'COMPLETED');

  // getVendorProperties returns a plain array, not { properties: [...] }
  const myProperties = Array.isArray(propertiesData) ? propertiesData : [];

  const stats = statsData?.stats;

  const handleApprove = async (id: string) => {
    setActingOnId(id);
    try {
      await approveTransaction.mutateAsync(id);
    } finally {
      setActingOnId(null);
    }
  };

  const handleReject = async (id: string) => {
    setActingOnId(id);
    try {
      await rejectTransaction.mutateAsync(id);
    } finally {
      setActingOnId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6 sm:mb-8">
            {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">
              Welcome back, {user?.fullName?.split(' ')[0]}
            </h1>
            <p className="text-[#89726B] text-sm sm:text-base">Here's what's happening with your listings</p>
          </div>

          {/* Stats */}
          {/* CHANGED: md:grid-cols-4 -> grid-cols-2 md:grid-cols-4, gap-6 -> gap-3 sm:gap-6 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500/10 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
                </div>
                {pendingApprovals.length > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                )}
              </div>
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoadingTransactions ? '—' : pendingApprovals.length}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Sales Awaiting Response</div>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Home className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                </div>
              </div>
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoadingStats ? '—' : stats?.pendingProperties ?? 0}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Listings Pending Admin Review</div>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#FF5E14]/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF5E14]" />
                </div>
              </div>
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoadingStats ? '—' : formatPrice(stats?.totalRevenue ?? 0)}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Total Revenue</div>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                </div>
              </div>
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoadingStats
                  ? '—'
                  : stats?.totalReviews
                    ? stats.averageRating.toFixed(1)
                    : '—'}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">
                {isLoadingStats
                  ? 'Avg Rating'
                  : stats?.totalReviews
                    ? `Avg Rating (${stats.totalReviews})`
                    : 'No reviews yet'}
              </div>
            </div>
          </div>

          {/* Sales Awaiting Response — the core approval flow */}
          <div className="mb-6 sm:mb-8">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#262626]">Sales Awaiting Your Response</h2>
              {pendingApprovals.length > 0 && (
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 shrink-0">
                  {pendingApprovals.length} pending
                </span>
              )}
            </div>

            {isLoadingTransactions ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-6 border border-gray-100">
                    <Skeleton className="h-5 w-1/3 mb-3" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                ))}
              </div>
            ) : pendingApprovals.length === 0 ? (
              <div className="bg-white rounded-xl p-6 sm:p-8 text-center border border-gray-100">
                <CheckCircle2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-[#262626] mb-1">All caught up</h3>
                <p className="text-sm text-[#89726B]">
                  New purchases will show up here for you to accept or decline.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingApprovals.map((t: any) => {
                  const acting = actingOnId === t._id;
                  return (
                    <div
                      key={t._id}
                      className="bg-white rounded-xl p-4 sm:p-6 border border-amber-200 shadow-sm"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-bold text-[#262626] mb-1 truncate">
                            {t.property?.title || 'Property unavailable'}
                          </h3>
                          <p className="text-sm text-[#89726B] mb-1">
                            Buyer: {t.buyer?.fullName || 'Unknown buyer'}
                          </p>
                          <p className="text-xl font-serif text-[#FF5E14]">
                            {formatPrice(t.amount)}
                          </p>
                        </div>

                        <div className="flex gap-3 shrink-0">
                          <Button
                            variant="outline"
                            onClick={() => handleReject(t._id)}
                            disabled={acting}
                            className="flex-1 sm:flex-none"
                          >
                            {acting && rejectTransaction.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 mr-1.5 inline" />
                                Decline &amp; Refund
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => handleApprove(t._id)}
                            disabled={acting}
                            className="flex-1 sm:flex-none"
                          >
                            {acting && approveTransaction.isPending ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle2 className="w-4 h-4 mr-1.5 inline" />
                                Accept Sale
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Link href="/dashboard/vendor/add">
              <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#FF5E14] rounded-lg flex items-center justify-center shrink-0">
                    <Home className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#262626] mb-1">List a Property</h3>
                    <p className="text-sm text-[#89726B]">Add a new listing</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/dashboard/vendor/sales">
              <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#262626] mb-1">Sales History</h3>
                    <p className="text-sm text-[#89726B]">View completed sales</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* My Properties */}
          <div className="mb-6 sm:mb-8">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#262626]">My Properties</h2>
              <Link
                href="/dashboard/vendor/add"
                className="text-sm font-medium text-[#FF5E14] hover:underline shrink-0"
              >
                + Add Property
              </Link>
            </div>

            {isLoadingProperties ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-xl p-4 border border-gray-100">
                    <Skeleton className="h-40 w-full mb-4 rounded-lg" />
                    <Skeleton className="h-5 w-2/3 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : myProperties.length === 0 ? (
              <div className="bg-white rounded-xl p-8 sm:p-10 text-center border border-gray-100">
                <Home className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-[#262626] mb-1">
                  No properties yet
                </h3>
                <p className="text-sm text-[#89726B] mb-4">
                  List your first property to get started.
                </p>
                <Link href="/dashboard/vendor/add">
                  <Button>Add Property</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {myProperties.map((property: any) => (
                  <Link
                    key={property._id}
                    href={`/properties/${property._id}`}
                    className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="relative h-40 w-full bg-gray-100">
                      {property.images?.[0] ? (
                        <Image
                          src={property.images[0]}
                          alt={property.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <Home className="w-10 h-10" />
                        </div>
                      )}
                      <span
                        className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full ${PROPERTY_STATUS_STYLES[property.status] || 'bg-gray-200 text-gray-600'
                          }`}
                      >
                        {PROPERTY_STATUS_LABELS[property.status] || property.status}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-[#262626] truncate mb-1">
                        {property.title}
                      </h3>
                      <p className="text-xs text-[#89726B] flex items-center gap-1 mb-2 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {property.address?.city}, {property.address?.state}
                      </p>
                      <p className="text-lg font-serif text-[#FF5E14]">
                        {formatPrice(property.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent completed sales */}
          {completedSales.length > 0 && (
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#262626] mb-4">Recent Sales</h2>
              <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-100">
                {completedSales.slice(0, 5).map((t: any) => (
                  <div key={t._id} className="flex items-center justify-between gap-3 p-4 sm:p-5">
                    <div className="min-w-0">
                      <p className="font-medium text-[#262626] truncate">
                        {t.property?.title || 'Property unavailable'}
                      </p>
                      <p className="text-sm text-[#89726B] truncate">{t.buyer?.fullName || 'Unknown buyer'}</p>
                    </div>
                    <p className="font-semibold text-[#262626] shrink-0">{formatPrice(t.amount)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default withAuth(VendorDashboard, ['VENDOR', 'ADMIN']);
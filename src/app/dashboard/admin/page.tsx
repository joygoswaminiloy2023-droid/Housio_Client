/* =========================================
   LUXE AI REAL ESTATE - ADMIN DASHBOARD
   ========================================= */

'use client';

import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useDashboardStats, useRevenueChart, usePendingVendors, useVendorApprovalActions } from '@/hooks/useDashboard';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Skeleton from '@/components/ui/Skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading } = useDashboardStats();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart();
  const { data: pendingVendorsData, isLoading: vendorsLoading } = usePendingVendors();
  const { setStatus } = useVendorApprovalActions();

  const stats = data?.stats;
  const propertyStats = data?.propertyStats;
  const recentActivity = data?.recentActivity || [];
  const pendingVendors = pendingVendorsData?.vendors || [];

  const propertyStatusData = propertyStats
    ? [
      { status: 'Approved', count: propertyStats.approved },
      { status: 'Pending', count: propertyStats.pending },
      { status: 'Rejected', count: propertyStats.rejected },
      { status: 'Sold', count: propertyStats.sold },
    ]
    : [];

  const revenueChartData = (revenueData || []).map((r: any) => ({
    month: MONTH_NAMES[r._id.month - 1],
    revenue: r.total,
  }));

  const formatTimeAgo = (date: string) => {
    const diffMs = Date.now() - new Date(date).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#262626] mb-2">Admin Dashboard</h1>
            <p className="text-[#89726B]">Platform overview and management controls</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {isLoading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                  <Skeleton className="h-12 w-12 rounded-lg mb-4" />
                  <Skeleton className="h-8 w-20 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))
            ) : (
              <>
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#FF5E14]/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-[#FF5E14]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#262626] mb-1">{(stats?.totalUsers ?? 0).toLocaleString()}</div>
                  <div className="text-sm text-[#89726B]">Total Users</div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#262626] mb-1">{(stats?.totalProperties ?? 0).toLocaleString()}</div>
                  <div className="text-sm text-[#89726B]">Total Properties</div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#262626] mb-1">{(stats?.pendingProperties ?? 0).toLocaleString()}</div>
                  <div className="text-sm text-[#89726B]">Pending Approvals</div>
                  {(stats?.pendingProperties ?? 0) > 0 && (
                    <div className="text-xs text-yellow-500 mt-2">Requires attention</div>
                  )}
                </div>

                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-[#262626] mb-1">
                    ${((stats?.totalRevenue ?? 0) / 1_000_000).toFixed(1)}M
                  </div>
                  <div className="text-sm text-[#89726B]">Platform Revenue</div>
                </div>
              </>
            )}
          </div>

          {/* Pending Vendor Approvals — only renders once loaded and non-empty */}
          {!vendorsLoading && pendingVendors.length > 0 && (
            <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#262626]">Pending Vendor Approvals</h3>
                <span className="text-xs font-medium text-[#FF5E14] bg-[#FF5E14]/10 px-2.5 py-1 rounded-full">
                  {pendingVendors.length} waiting
                </span>
              </div>
              <div className="space-y-3">
                {pendingVendors.map((vendor: any) => (
                  <div
                    key={vendor._id}
                    className="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#262626] truncate">{vendor.fullName}</p>
                      <p className="text-sm text-[#89726B] truncate">{vendor.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-4">
                      <button
                        onClick={() => setStatus.mutate({ id: vendor._id, status: 'APPROVED' })}
                        disabled={setStatus.isPending}
                        className="px-3 py-1.5 text-sm font-medium text-white bg-[#FF5E14] rounded-lg hover:bg-[#e54d0f] transition-colors disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setStatus.mutate({ id: vendor._id, status: 'REJECTED' })}
                        disabled={setStatus.isPending}
                        className="px-3 py-1.5 text-sm font-medium text-[#262626] bg-white border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#262626] mb-4">Revenue Trend (last 6 months)</h3>
              {revenueLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: any) => `$${Number(value).toLocaleString()}`} />
                    <Line type="monotone" dataKey="revenue" stroke="#FF5E14" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-[#89726B] text-sm">
                  No completed transactions in the last 6 months yet.
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#262626] mb-4">Property Status Distribution</h3>
              {isLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={propertyStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#FF5E14" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#262626] mb-4">Recent Platform Activity</h3>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity: any, index: number) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="font-medium text-[#262626]">{activity.message}</p>
                      <p className="text-sm text-[#89726B]">{activity.detail}</p>
                    </div>
                    <span className="text-sm text-[#89726B]">{formatTimeAgo(activity.time)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#89726B]">No recent activity yet.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default withAuth(AdminDashboard, ['ADMIN']);
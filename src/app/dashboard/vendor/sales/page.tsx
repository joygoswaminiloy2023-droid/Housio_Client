/* =========================================
   LUXE AI REAL ESTATE - VENDOR SALES PAGE

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally -- same core fix as every
     other dashboard page: "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8".
   - Stats grid: "md:grid-cols-4" jumped straight from 1 to 4 columns.
     Added "grid-cols-2 md:grid-cols-4" so phones get 2x2 instead of a
     tall single column, plus tighter padding/font sizing on mobile.
   - Chart cards: added mobile-height variants (220px vs 300px) and
     shrunk padding, same pattern as the admin analytics page fix.
   - Recent Sales table already had "overflow-x-auto" -- kept, tightened
     cell padding and added whitespace-nowrap so columns don't wrap
     awkwardly while scrolling.
   ========================================= */

'use client';

import React, { useMemo, useState, useEffect } from 'react';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import { useTransactions } from '@/hooks/usePayments';
import { useVendorProperties } from '@/hooks/useProperties';
import Skeleton from '@/components/ui/Skeleton';
import { formatPrice } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const TYPE_COLORS: Record<string, string> = {
  APARTMENT: '#FF5E14',
  HOUSE: '#262626',
  CONDO: '#89726B',
  TOWNHOUSE: '#3B82F6',
  COMMERCIAL: '#FFA500',
};

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

// CHANGED: lightweight breakpoint hook (same as admin analytics page) so
// Recharts height/label sizing can shrink on mobile -- ResponsiveContainer
// only auto-handles width, not height or internal font/label sizing.
function useIsMobile(breakpointPx = 640) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpointPx);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [breakpointPx]);
  return isMobile;
}

const VendorSalesPage: React.FC = () => {
  const { data: transactionsData, isLoading: isLoadingTransactions } = useTransactions();
  const { data: propertiesData, isLoading: isLoadingProperties } = useVendorProperties();

  const isMobile = useIsMobile();
  const chartHeight = isMobile ? 220 : 300;

  const transactions = Array.isArray(transactionsData) ? transactionsData : [];
  const properties = Array.isArray(propertiesData) ? propertiesData : [];
  const isLoading = isLoadingTransactions || isLoadingProperties;

  const propertyById = useMemo(() => {
    const map = new Map<string, any>();
    properties.forEach((p: any) => map.set(p._id, p));
    return map;
  }, [properties]);

  const completedSales = useMemo(
    () =>
      transactions
        .filter((t: any) => t.status === 'COMPLETED')
        .sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [transactions]
  );

  const totalRevenue = useMemo(
    () => completedSales.reduce((sum: number, t: any) => sum + (t.amount || 0), 0),
    [completedSales]
  );

  const propertiesSoldCount = completedSales.length;

  const avgSalePrice =
    propertiesSoldCount > 0 ? totalRevenue / propertiesSoldCount : 0;

  // Days-to-sell: gap between a property's listing date and the sale's
  // completion date. Only computed for sales where we can resolve the
  // matching property (via the populated t.property or a lookup by id).
  const avgDaysToSell = useMemo(() => {
    const diffs: number[] = [];
    completedSales.forEach((t: any) => {
      const property = t.property || propertyById.get(t.propertyId);
      if (!property?.createdAt || !t.createdAt) return;
      const listed = new Date(property.createdAt).getTime();
      const sold = new Date(t.createdAt).getTime();
      const days = (sold - listed) / (1000 * 60 * 60 * 24);
      if (days >= 0) diffs.push(days);
    });
    if (diffs.length === 0) return null;
    return diffs.reduce((a, b) => a + b, 0) / diffs.length;
  }, [completedSales, propertyById]);

  // Month-over-month deltas — only shown when we actually have both
  // months of data, rather than inventing a percentage.
  const { revenueDeltaPct, salesDeltaPct } = useMemo(() => {
    const now = new Date();
    const thisMonthKey = monthKey(now);
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthKey = monthKey(lastMonthDate);

    let thisMonthRevenue = 0;
    let lastMonthRevenue = 0;
    let thisMonthCount = 0;
    let lastMonthCount = 0;

    completedSales.forEach((t: any) => {
      const key = monthKey(new Date(t.createdAt));
      if (key === thisMonthKey) {
        thisMonthRevenue += t.amount || 0;
        thisMonthCount += 1;
      } else if (key === lastMonthKey) {
        lastMonthRevenue += t.amount || 0;
        lastMonthCount += 1;
      }
    });

    const revenueDeltaPct =
      lastMonthRevenue > 0
        ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
        : null;
    const salesDeltaPct =
      lastMonthCount > 0
        ? ((thisMonthCount - lastMonthCount) / lastMonthCount) * 100
        : null;

    return { revenueDeltaPct, salesDeltaPct };
  }, [completedSales]);

  // Last 6 months of revenue, oldest to newest, filled with 0 for empty months.
  const monthlySales = useMemo(() => {
    const now = new Date();
    const buckets: { month: string; revenue: number; properties: number }[] = [];
    const bucketMap = new Map<string, { revenue: number; properties: number }>();

    completedSales.forEach((t: any) => {
      const key = monthKey(new Date(t.createdAt));
      const existing = bucketMap.get(key) || { revenue: 0, properties: 0 };
      existing.revenue += t.amount || 0;
      existing.properties += 1;
      bucketMap.set(key, existing);
    });

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = monthKey(d);
      const bucket = bucketMap.get(key) || { revenue: 0, properties: 0 };
      buckets.push({
        month: MONTH_LABELS[d.getMonth()],
        revenue: bucket.revenue,
        properties: bucket.properties,
      });
    }

    return buckets;
  }, [completedSales]);

  const propertyTypeData = useMemo(() => {
    const counts = new Map<string, number>();
    completedSales.forEach((t: any) => {
      const property = t.property || propertyById.get(t.propertyId);
      const type = property?.propertyType || 'OTHER';
      counts.set(type, (counts.get(type) || 0) + 1);
    });

    return Array.from(counts.entries()).map(([type, count]) => ({
      name: type.charAt(0) + type.slice(1).toLowerCase(),
      value: count,
      color: TYPE_COLORS[type] || '#9CA3AF',
    }));
  }, [completedSales, propertyById]);

  const pendingSales = transactions.filter(
    (t: any) => t.status === 'PENDING_APPROVAL'
  );

  const recentSales = [...completedSales, ...pendingSales]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 sm:mb-8">
            {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Sales Analytics</h1>
            <p className="text-[#89726B] text-sm sm:text-base">Track your property sales performance</p>
          </div>

          {/* Stats Overview */}
          {/* CHANGED: md:grid-cols-4 -> grid-cols-2 md:grid-cols-4, gap-6 -> gap-3 sm:gap-6 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoading ? <Skeleton className="h-8 w-24" /> : formatPrice(totalRevenue)}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Total Revenue</div>
              {!isLoading && revenueDeltaPct !== null && (
                <div
                  className={`text-xs mt-2 ${revenueDeltaPct >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                >
                  {revenueDeltaPct >= 0 ? '+' : ''}
                  {revenueDeltaPct.toFixed(1)}% from last month
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoading ? <Skeleton className="h-8 w-12" /> : propertiesSoldCount}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Properties Sold</div>
              {!isLoading && salesDeltaPct !== null && (
                <div
                  className={`text-xs mt-2 ${salesDeltaPct >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                >
                  {salesDeltaPct >= 0 ? '+' : ''}
                  {salesDeltaPct.toFixed(1)}% from last month
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoading ? <Skeleton className="h-8 w-20" /> : formatPrice(avgSalePrice)}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Avg Sale Price</div>
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">
                {isLoading ? (
                  <Skeleton className="h-8 w-10" />
                ) : avgDaysToSell !== null ? (
                  Math.round(avgDaysToSell)
                ) : (
                  '—'
                )}
              </div>
              <div className="text-xs sm:text-sm text-[#89726B]">Avg Days to Sell</div>
            </div>
          </div>

          {/* Charts */}
          {/* CHANGED: gap-6 -> gap-4 sm:gap-6, mb-8 -> mb-6 sm:mb-8 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Monthly Revenue</h3>
              {isLoading ? (
                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <BarChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: isMobile ? 10 : 12 }} />
                    <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                    <Tooltip formatter={(value: any) => formatPrice(value)} />
                    <Bar dataKey="revenue" fill="#FF5E14" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Sales by Property Type</h3>
              {isLoading ? (
                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
              ) : propertyTypeData.length === 0 ? (
                <div className="h-[220px] sm:h-[300px] flex items-center justify-center text-sm text-[#89726B]">
                  No completed sales yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={chartHeight}>
                  <PieChart>
                    <Pie
                      data={propertyTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                      outerRadius={isMobile ? 70 : 80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {propertyTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Recent Sales</h3>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : recentSales.length === 0 ? (
              <p className="text-sm text-[#89726B] py-6 text-center">
                No sales yet — completed and pending sales will appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">
                        Property
                      </th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">
                        Type
                      </th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">
                        Sale Price
                      </th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">
                        Date
                      </th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSales.map((t: any) => {
                      const property = t.property || propertyById.get(t.propertyId);
                      const isCompleted = t.status === 'COMPLETED';
                      return (
                        <tr key={t._id} className="border-b border-gray-100">
                          <td className="py-3 px-3 sm:px-4 text-sm text-[#262626] whitespace-nowrap">
                            {property?.title || 'Property unavailable'}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">
                            {property?.propertyType
                              ? property.propertyType.charAt(0) +
                              property.propertyType.slice(1).toLowerCase()
                              : '—'}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-sm font-medium text-[#262626] whitespace-nowrap">
                            {formatPrice(t.amount)}
                          </td>
                          <td className="py-3 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">
                            {new Date(t.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="py-3 px-3 sm:px-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded-full ${isCompleted
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                                }`}
                            >
                              {isCompleted ? 'Completed' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default withAuth(VendorSalesPage, ['VENDOR', 'ADMIN']);
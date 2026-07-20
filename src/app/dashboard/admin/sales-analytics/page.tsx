/* =========================================
   LUXE AI REAL ESTATE - SALES ANALYTICS PAGE

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally -- reserves 256px for the
     sidebar at every width, clipping everything on phones. Changed to
     "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8", same pattern as the
     other dashboard pages already fixed.
   - Stat cards grid: "md:grid-cols-3" jumped straight from 1 to 3
     columns. Added "sm:grid-cols-2" step so tablets get 2 before
     desktop gets 3, and reduced number/padding size on mobile.
   - Chart section headings/padding shrunk on mobile (p-4 sm:p-6,
     text-base sm:text-lg) so chart cards don't feel oversized.
   - Chart heights reduced on mobile (height=220 sm:300 via a small
     hook) since a fixed 300px tall chart eats a lot of vertical space
     on a phone with limited width to render bars/lines legibly.
   - "Top Vendors by Revenue" used a vertical BarChart with a fixed
     YAxis width={120} for vendor names -- on narrow screens this left
     very little room for the actual bars. Reduced to width={80} and
     smaller font on mobile via a responsive tick size.
   - Pie chart labels ("method (count)") can overlap/overflow on narrow
     containers; reduced outerRadius on mobile so labels have more
     breathing room.
   ========================================= */

'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { transactionsApi } from '@/lib/services/api';
import { useRevenueChart, useSalesBreakdown } from '@/hooks/useDashboard';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Skeleton from '@/components/ui/Skeleton';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PIE_COLORS = ['#FF5E14', '#262626', '#89726B', '#F2A65A'];

// CHANGED: small helper hook so chart heights/sizes can shrink on mobile
// without needing a full resize-observer setup. Recharts' ResponsiveContainer
// only handles width automatically, not height, so we drive height off a
// simple viewport breakpoint check.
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

const SalesAnalyticsPage: React.FC = () => {
    const { data: revenueData, isLoading: revenueLoading } = useRevenueChart();
    const { data: breakdown, isLoading: breakdownLoading } = useSalesBreakdown();
    const { data, isLoading: txLoading } = useQuery({
        queryKey: ['transactions', 'all'],
        queryFn: () => transactionsApi.getAll(),
    });

    const isMobile = useIsMobile();
    const chartHeight = isMobile ? 220 : 300;

    const transactions = data?.transactions || [];

    const revenueChartData = (revenueData || []).map((r: any) => ({
        month: `${MONTH_NAMES[r._id.month - 1]} ${r._id.year}`,
        revenue: r.total,
        count: r.count,
    }));

    const statusBreakdown = useMemo(() => {
        const counts: Record<string, number> = {};
        transactions.forEach((t: any) => {
            counts[t.status] = (counts[t.status] || 0) + 1;
        });
        return Object.entries(counts).map(([status, count]) => ({ status, count }));
    }, [transactions]);

    const avgDealSize = useMemo(() => {
        const completed = transactions.filter((t: any) => t.status === 'COMPLETED');
        if (completed.length === 0) return 0;
        const total = completed.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
        return total / completed.length;
    }, [transactions]);

    const conversionRate = useMemo(() => {
        if (transactions.length === 0) return 0;
        const completed = transactions.filter((t: any) => t.status === 'COMPLETED').length;
        return (completed / transactions.length) * 100;
    }, [transactions]);

    const paymentMethods = breakdown?.paymentMethods || [];
    const topVendors = breakdown?.topVendors || [];

    const isLoading = revenueLoading || txLoading;

    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />

            {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
            <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-6 sm:mb-8">
                        {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Sales Analytics</h1>
                        <p className="text-[#89726B] text-sm sm:text-base">Revenue trends and transaction performance</p>
                    </div>

                    {/* CHANGED: md:grid-cols-3 -> sm:grid-cols-2 md:grid-cols-3, gap-6 -> gap-4 sm:gap-6 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                        {isLoading ? (
                            [1, 2, 3].map((i) => (
                                <div key={i} className="bg-white rounded-xl p-5 sm:p-6 shadow-sm">
                                    <Skeleton className="h-8 w-24 mb-2" />
                                    <Skeleton className="h-4 w-32" />
                                </div>
                            ))
                        ) : (
                            <>
                                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm">
                                    <div className="text-2xl sm:text-3xl font-bold text-[#262626] mb-1">
                                        ${avgDealSize.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                    </div>
                                    <div className="text-sm text-[#89726B]">Average Deal Size</div>
                                </div>
                                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm">
                                    <div className="text-2xl sm:text-3xl font-bold text-[#262626] mb-1">{conversionRate.toFixed(1)}%</div>
                                    <div className="text-sm text-[#89726B]">Completion Rate</div>
                                </div>
                                <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm sm:col-span-2 md:col-span-1">
                                    <div className="text-2xl sm:text-3xl font-bold text-[#262626] mb-1">{transactions.length}</div>
                                    <div className="text-sm text-[#89726B]">Total Transactions</div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* CHANGED: gap-6 -> gap-4 sm:gap-6, mb-6 -> mb-4 sm:mb-6 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6">
                        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                            <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Revenue Trend</h3>
                            {revenueLoading ? (
                                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
                            ) : revenueChartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={chartHeight}>
                                    <LineChart data={revenueChartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" tick={{ fontSize: isMobile ? 10 : 12 }} />
                                        <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                                        <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                                        <Line type="monotone" dataKey="revenue" stroke="#FF5E14" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[220px] sm:h-[300px] flex items-center justify-center text-[#89726B] text-sm">
                                    No completed transactions yet.
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                            <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Transactions by Status</h3>
                            {txLoading ? (
                                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
                            ) : statusBreakdown.length > 0 ? (
                                <ResponsiveContainer width="100%" height={chartHeight}>
                                    <BarChart data={statusBreakdown}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="status" tick={{ fontSize: isMobile ? 10 : 12 }} />
                                        <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                                        <Tooltip />
                                        <Bar dataKey="count" fill="#FF5E14" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[220px] sm:h-[300px] flex items-center justify-center text-[#89726B] text-sm">
                                    No transactions yet.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* CHANGED: gap-6 -> gap-4 sm:gap-6 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                            <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Payment Method Breakdown</h3>
                            {breakdownLoading ? (
                                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
                            ) : paymentMethods.length > 0 ? (
                                <ResponsiveContainer width="100%" height={chartHeight}>
                                    <PieChart>
                                        <Pie
                                            data={paymentMethods}
                                            dataKey="total"
                                            nameKey="method"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={isMobile ? 70 : 100}
                                            label={(entry: any) => `${entry.method} (${entry.count})`}
                                        >
                                            {paymentMethods.map((_: any, i: number) => (
                                                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                                        <Legend wrapperStyle={{ fontSize: isMobile ? 11 : 13 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[220px] sm:h-[300px] flex items-center justify-center text-[#89726B] text-sm">
                                    No completed transactions yet.
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                            <h3 className="text-base sm:text-lg font-bold text-[#262626] mb-4">Top Vendors by Revenue</h3>
                            {breakdownLoading ? (
                                <Skeleton className="h-[220px] sm:h-[300px] w-full" />
                            ) : topVendors.length > 0 ? (
                                <ResponsiveContainer width="100%" height={chartHeight}>
                                    <BarChart data={topVendors} layout="vertical" margin={{ left: isMobile ? 8 : 40 }}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis type="number" tick={{ fontSize: isMobile ? 10 : 12 }} />
                                        <YAxis
                                            type="category"
                                            dataKey="vendorName"
                                            width={isMobile ? 80 : 120}
                                            tick={{ fontSize: isMobile ? 10 : 12 }}
                                        />
                                        <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
                                        <Bar dataKey="revenue" fill="#FF5E14" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-[220px] sm:h-[300px] flex items-center justify-center text-[#89726B] text-sm">
                                    No completed transactions yet.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default withAuth(SalesAnalyticsPage, ['ADMIN']);
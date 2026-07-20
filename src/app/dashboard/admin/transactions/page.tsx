/* =========================================
   LUXE AI REAL ESTATE - ADMIN TRANSACTIONS PAGE

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally -- reserves 256px for the
     sidebar at every width, clipping everything on phones. Changed to
     "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8", same pattern as every
     other dashboard page already fixed.
   - Stat cards: "md:grid-cols-4" jumped straight from 1 column to 4.
     Added "grid-cols-2 sm:grid-cols-2 md:grid-cols-4" so phones get a
     2x2 grid instead of 4 cramped cards stacked full-width, and shrunk
     padding/font size on mobile.
   - The table itself already had "overflow-x-auto" on its wrapper, so
     it will scroll horizontally on narrow screens rather than break the
     layout -- left that behavior as-is since a data table with 7
     columns genuinely needs horizontal scroll on mobile, but reduced
     header/cell padding slightly (px-4 -> px-3 sm:px-4) so more columns
     fit before scrolling kicks in.
   - Section header padding reduced on mobile (p-6 -> p-4 sm:p-6).
   ========================================= */

'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { transactionsApi } from '@/lib/services/api';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Skeleton from '@/components/ui/Skeleton';

// Best-effort field readers: your transaction documents may store
// buyer/vendor/property as raw ObjectId strings, or as populated
// objects if your controller does a $lookup. This handles both so the
// UI never crashes, but confirm against your real controller response
// to know which case actually applies.
const readEmail = (val: any) => (typeof val === 'string' ? val : val?.email || '—');
const readTitle = (val: any) => (typeof val === 'string' ? val : val?.title || '—');

const AdminTransactionsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['transactions', 'all'],
    queryFn: () => transactionsApi.getAll(),
  });

  const transactions = data?.transactions || [];

  const totals = useMemo(() => {
    const completed = transactions.filter((t: any) => t.status === 'COMPLETED');
    const pending = transactions.filter((t: any) => t.status === 'PENDING');
    const totalVolume = transactions.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
    const completedVolume = completed.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
    const pendingVolume = pending.reduce((sum: number, t: any) => sum + (t.amount || 0), 0);

    return {
      totalVolume,
      totalCount: transactions.length,
      completedVolume,
      pendingVolume,
    };
  }, [transactions]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'REFUNDED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatMoney = (n: number) => `$${(n / 1_000_000).toFixed(1)}M`;

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 sm:mb-8">
            {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Transaction Ledger</h1>
            <p className="text-[#89726B] text-sm sm:text-base">View all platform transactions and payment history</p>
          </div>

          {/* CHANGED: md:grid-cols-4 -> grid-cols-2 md:grid-cols-4, gap-6 -> gap-3 sm:gap-6 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
            {isLoading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <Skeleton className="h-8 w-24 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))
            ) : (
              <>
                <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">{formatMoney(totals.totalVolume)}</div>
                  <div className="text-xs sm:text-sm text-[#89726B]">Total Volume</div>
                </div>
                <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">{totals.totalCount}</div>
                  <div className="text-xs sm:text-sm text-[#89726B]">Total Transactions</div>
                </div>
                <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">{formatMoney(totals.completedVolume)}</div>
                  <div className="text-xs sm:text-sm text-[#89726B]">Completed</div>
                </div>
                <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <div className="text-xl sm:text-3xl font-bold text-[#262626] mb-1">{formatMoney(totals.pendingVolume)}</div>
                  <div className="text-xs sm:text-sm text-[#89726B]">Pending</div>
                </div>
              </>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {/* CHANGED: p-6 -> p-4 sm:p-6 */}
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h3 className="text-base sm:text-lg font-bold text-[#262626]">Recent Transactions</h3>
            </div>

            {isLoading ? (
              <div className="p-4 sm:p-6 space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : transactions.length > 0 ? (
              /* Table already scrolls horizontally on narrow screens via
                 overflow-x-auto -- left as-is, just tightened cell padding
                 below so more columns are visible before scroll kicks in. */
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Transaction ID</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Property</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Buyer</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Vendor</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Amount</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Status</th>
                      <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction: any) => (
                      <tr key={transaction._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-3 sm:px-4 text-sm font-medium text-[#262626] whitespace-nowrap">
                          {String(transaction._id).slice(-8).toUpperCase()}
                        </td>
                        <td className="py-4 px-3 sm:px-4 text-sm text-[#262626] whitespace-nowrap">{readTitle(transaction.property ?? transaction.propertyId)}</td>
                        <td className="py-4 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">{readEmail(transaction.buyer ?? transaction.userId)}</td>
                        <td className="py-4 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">{readEmail(transaction.vendor ?? transaction.vendorId)}</td>
                        <td className="py-4 px-3 sm:px-4 text-sm font-medium text-[#262626] whitespace-nowrap">
                          ${Number(transaction.amount || 0).toLocaleString()}
                        </td>
                        <td className="py-4 px-3 sm:px-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(transaction.status)}`}>
                            {transaction.status}
                          </span>
                        </td>
                        <td className="py-4 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">
                          {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 sm:p-12 text-center text-[#89726B]">No transactions yet.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default withAuth(AdminTransactionsPage, ['ADMIN']);
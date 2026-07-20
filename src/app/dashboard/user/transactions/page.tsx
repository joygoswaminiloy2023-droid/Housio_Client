/* =========================================
   LUXE AI REAL ESTATE - USER TRANSACTION HISTORY
   ========================================= */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTransactions } from '@/hooks/usePayments';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import Skeleton from '@/components/ui/Skeleton';
import { withAuth } from '@/components/shared/AuthContext';
import { Receipt, ExternalLink } from 'lucide-react';

type StatusFilter = 'ALL' | 'COMPLETED' | 'PENDING' | 'FAILED';

const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

const STATUS_STYLES: Record<string, string> = {
    COMPLETED: 'bg-green-50 text-green-700 border-green-200',
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    FAILED: 'bg-red-50 text-red-700 border-red-200',
    REJECTED: 'bg-red-50 text-red-700 border-red-200',
};

const formatDate = (value?: string) => {
    if (!value) return '—';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const formatPrice = (value?: number) => {
    if (value === undefined || value === null) return '—';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
};

const UserTransactionsPage: React.FC = () => {
    const { data: transactionsData, isLoading } = useTransactions();
    const transactions = Array.isArray(transactionsData) ? transactionsData : [];

    const [filter, setFilter] = useState<StatusFilter>('ALL');

    const filtered = transactions.filter((t: any) =>
        filter === 'ALL' ? true : (t.status || '').toUpperCase() === filter
    );

    const filterCounts = {
        ALL: transactions.length,
        COMPLETED: transactions.filter((t: any) => t.status === 'COMPLETED').length,
        PENDING: transactions.filter((t: any) => t.status === 'PENDING').length,
        FAILED: transactions.filter((t: any) => t.status === 'FAILED' || t.status === 'REJECTED').length,
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />

            <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-6">
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Transaction History</h1>
                        <p className="text-[#89726B] text-sm sm:text-base">
                            A record of every payment you've made on Luxe AI
                        </p>
                    </div>

                    {/* Filter pills */}
                    <div className="flex flex-wrap gap-2 mb-6">
                        {(['ALL', 'COMPLETED', 'PENDING', 'FAILED'] as StatusFilter[]).map((key) => (
                            <button
                                key={key}
                                onClick={() => setFilter(key)}
                                className={cn(
                                    'px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors border',
                                    filter === key
                                        ? 'bg-[#FF5E14] text-white border-[#FF5E14]'
                                        : 'bg-white text-[#89726B] border-[#E8E0DD] hover:bg-[#F8F6F5]'
                                )}
                            >
                                {key === 'ALL' ? 'All' : key.charAt(0) + key.slice(1).toLowerCase()}
                                <span className="ml-1.5 opacity-70">({filterCounts[key]})</span>
                            </button>
                        ))}
                    </div>

                    {/* Loading state */}
                    {isLoading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="bg-white rounded-xl p-4 sm:p-5 shadow-sm flex items-center gap-4">
                                    <Skeleton className="h-14 w-14 rounded-lg shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-1/3" />
                                        <Skeleton className="h-3 w-1/4" />
                                    </div>
                                    <Skeleton className="h-6 w-20 shrink-0" />
                                </div>
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        /* Empty state */
                        <div className="bg-white rounded-xl p-8 sm:p-12 text-center">
                            <Receipt className="w-14 h-14 sm:w-16 sm:h-16 text-[#89726B] mx-auto mb-4" />
                            <h3 className="text-lg sm:text-xl font-bold text-[#262626] mb-2">
                                {filter === 'ALL' ? 'No transactions yet' : `No ${filter.toLowerCase()} transactions`}
                            </h3>
                            <p className="text-[#89726B] mb-6 text-sm sm:text-base">
                                {filter === 'ALL'
                                    ? 'Purchases you make will show up here.'
                                    : 'Try a different filter to see other transactions.'}
                            </p>
                            {filter === 'ALL' && (
                                <Link
                                    href="/properties"
                                    className="inline-block px-6 py-3 bg-[#FF5E14] text-white rounded-lg font-medium hover:bg-[#e54d0f] transition-colors"
                                >
                                    Browse Properties
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Desktop table */}
                            <div className="hidden md:block bg-white rounded-xl shadow-sm overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-[#E8E0DD] text-left text-xs uppercase tracking-wider text-[#89726B]">
                                            <th className="px-5 py-3.5 font-semibold">Property</th>
                                            <th className="px-5 py-3.5 font-semibold">Date</th>
                                            <th className="px-5 py-3.5 font-semibold">Amount</th>
                                            <th className="px-5 py-3.5 font-semibold">Payment Method</th>
                                            <th className="px-5 py-3.5 font-semibold">Status</th>
                                            <th className="px-5 py-3.5 font-semibold text-right">Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtered.map((t: any) => (
                                            <tr key={t._id} className="border-b border-[#F0EBE9] last:border-0 hover:bg-[#F8F6F5] transition-colors">
                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-[#262626]">
                                                        {t.property?.title || 'Property removed'}
                                                    </div>
                                                    {t.property?.address?.city && (
                                                        <div className="text-xs text-[#89726B]">{t.property.address.city}</div>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4 text-[#89726B]">{formatDate(t.createdAt)}</td>
                                                <td className="px-5 py-4 font-semibold text-[#262626]">{formatPrice(t.amount)}</td>
                                                <td className="px-5 py-4 text-[#89726B] capitalize">
                                                    {t.paymentMethod?.toLowerCase() || 'Card'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={cn(
                                                            'inline-block px-2.5 py-1 rounded-full text-xs font-semibold border',
                                                            STATUS_STYLES[t.status] || 'bg-gray-50 text-gray-700 border-gray-200'
                                                        )}
                                                    >
                                                        {t.status || 'UNKNOWN'}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    {t.property?._id && (
                                                        <Link
                                                            href={`/properties/${t.property._id}`}
                                                            className="inline-flex items-center gap-1 text-[#FF5E14] text-xs font-semibold hover:underline"
                                                        >
                                                            View <ExternalLink className="w-3 h-3" />
                                                        </Link>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile cards */}
                            <div className="md:hidden space-y-3">
                                {filtered.map((t: any) => (
                                    <div key={t._id} className="bg-white rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <div>
                                                <div className="font-semibold text-[#262626] text-sm">
                                                    {t.property?.title || 'Property removed'}
                                                </div>
                                                {t.property?.address?.city && (
                                                    <div className="text-xs text-[#89726B]">{t.property.address.city}</div>
                                                )}
                                            </div>
                                            <span
                                                className={cn(
                                                    'shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border',
                                                    STATUS_STYLES[t.status] || 'bg-gray-50 text-gray-700 border-gray-200'
                                                )}
                                            >
                                                {t.status || 'UNKNOWN'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between text-sm mt-3 pt-3 border-t border-[#F0EBE9]">
                                            <span className="text-[#89726B]">{formatDate(t.createdAt)}</span>
                                            <span className="font-semibold text-[#262626]">{formatPrice(t.amount)}</span>
                                        </div>

                                        {t.property?._id && (
                                            <Link
                                                href={`/properties/${t.property._id}`}
                                                className="mt-3 inline-flex items-center gap-1 text-[#FF5E14] text-xs font-semibold hover:underline"
                                            >
                                                View property <ExternalLink className="w-3 h-3" />
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

export default withAuth(UserTransactionsPage, ['USER']);
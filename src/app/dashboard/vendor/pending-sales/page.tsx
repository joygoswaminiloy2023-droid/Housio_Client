/* =========================================
   LUXE AI REAL ESTATE - VENDOR PENDING SALES

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-4 sm:p-6 lg:p-8" -- the ml-64 had no lg: prefix,
     so the 256px sidebar margin applied at every width, clipping content
     on phones even though the padding itself was already responsive.
     Changed to "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8" (dropped the
     bare lg:p-8 duplicate since it's now folded into the base fix,
     added pt-14 for the mobile top bar).
   - Pending-sale card action row ("flex gap-2" inside a "flex flex-col
     items-start sm:items-end") already stacked reasonably, left as-is.
   - History table already had "overflow-x-auto" via its wrapper --
     kept, just tightened header/cell padding slightly for mobile.
   ========================================= */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import Skeleton from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import { withAuth } from '@/components/shared/AuthContext';
import {
    useTransactions,
    useApproveTransaction,
    useRejectTransaction,
} from '@/hooks/usePayments';
import { formatPrice } from '@/lib/utils';
import { CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const styles: Record<string, string> = {
        PENDING_APPROVAL: 'bg-amber-100 text-amber-700',
        COMPLETED: 'bg-emerald-100 text-emerald-700',
        REFUNDED: 'bg-gray-200 text-gray-600',
        PENDING: 'bg-gray-200 text-gray-600',
        FAILED: 'bg-red-100 text-red-700',
    };
    const labels: Record<string, string> = {
        PENDING_APPROVAL: 'Awaiting your decision',
        COMPLETED: 'Completed',
        REFUNDED: 'Refunded',
        PENDING: 'Payment pending',
        FAILED: 'Failed',
    };

    return (
        <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-200 text-gray-600'
                }`}
        >
            {labels[status] || status}
        </span>
    );
};

const PendingSalesPage: React.FC = () => {
    const { data: transactions, isLoading } = useTransactions();
    const approveTransaction = useApproveTransaction();
    const rejectTransaction = useRejectTransaction();
    const [actionError, setActionError] = useState<string | null>(null);
    const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);

    const allTransactions = Array.isArray(transactions) ? transactions : [];
    const pending = allTransactions.filter((t: any) => t.status === 'PENDING_APPROVAL');
    const history = allTransactions.filter((t: any) => t.status !== 'PENDING_APPROVAL');

    const handleApprove = async (id: string) => {
        setActionError(null);
        try {
            await approveTransaction.mutateAsync(id);
        } catch (err: any) {
            setActionError(err?.message || 'Failed to approve this sale.');
        }
    };

    const handleReject = async (id: string) => {
        setActionError(null);
        try {
            await rejectTransaction.mutateAsync(id);
            setConfirmRejectId(null);
        } catch (err: any) {
            setActionError(err?.message || 'Failed to reject this sale.');
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF8F7]">
            <SidebarDashboard />

            {/* CHANGED: ml-64 p-4 sm:p-6 lg:p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
            <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
                <div className="max-w-5xl mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex flex-col gap-2 border-l-4 border-[#FF5E14] pl-4 py-1">
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] tracking-tight">
                            Pending Sales
                        </h1>
                        <p className="text-[#89726B] text-sm sm:text-base">
                            Review payments awaiting your approval before a sale is finalized
                        </p>
                    </div>

                    {actionError && (
                        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5">
                            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{actionError}</p>
                        </div>
                    )}

                    {/* Pending section */}
                    <section>
                        <h2 className="text-lg font-bold text-[#1A1A1A] mb-4 flex items-center gap-2 flex-wrap">
                            <Clock className="w-5 h-5 text-[#FF5E14]" />
                            Awaiting Your Decision
                            {pending.length > 0 && (
                                <span className="text-sm font-semibold text-[#FF5E14] bg-[#FF5E14]/10 px-2 py-0.5 rounded-full">
                                    {pending.length}
                                </span>
                            )}
                        </h2>

                        {isLoading ? (
                            <div className="space-y-4">
                                {[1, 2].map((i) => (
                                    <div key={i} className="bg-white rounded-2xl p-6">
                                        <Skeleton className="h-6 w-1/3 mb-3" />
                                        <Skeleton className="h-4 w-1/2" />
                                    </div>
                                ))}
                            </div>
                        ) : pending.length === 0 ? (
                            <div className="bg-white rounded-3xl p-8 sm:p-10 text-center shadow-sm">
                                <CheckCircle2 className="w-12 h-12 text-[#89726B] mx-auto mb-3" />
                                <h3 className="text-base font-bold text-[#1A1A1A] mb-1">All caught up</h3>
                                <p className="text-sm text-[#89726B]">
                                    No sales are currently waiting on your approval.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {pending.map((t: any) => {
                                    const isBusy =
                                        (approveTransaction.isPending &&
                                            approveTransaction.variables === t._id) ||
                                        (rejectTransaction.isPending && rejectTransaction.variables === t._id);

                                    return (
                                        <div
                                            key={t._id}
                                            className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <StatusBadge status={t.status} />
                                                    </div>
                                                    <Link
                                                        href={`/properties/${t.property?._id}`}
                                                        className="font-bold text-[#1A1A1A] hover:text-[#FF5E14] transition-colors truncate block"
                                                    >
                                                        {t.property?.title || 'Property unavailable'}
                                                    </Link>
                                                    <p className="text-sm text-[#89726B] mt-0.5">
                                                        {t.property?.address?.city
                                                            ? `${t.property.address.city}, ${t.property.address.state}`
                                                            : ''}
                                                    </p>
                                                    <p className="text-sm text-[#89726B] mt-1">
                                                        Buyer: <span className="text-[#1A1A1A] font-medium">{t.buyer?.fullName || 'Unknown'}</span>
                                                        {t.buyer?.email && (
                                                            <span className="text-[#B8A9A3]"> ({t.buyer.email})</span>
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
                                                    <p className="text-xl font-bold text-[#FF5E14]">
                                                        {formatPrice(t.amount)}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {confirmRejectId === t._id ? (
                                                            <>
                                                                <span className="text-xs text-[#89726B] self-center mr-1">
                                                                    Refund buyer & decline?
                                                                </span>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    disabled={isBusy}
                                                                    onClick={() => setConfirmRejectId(null)}
                                                                >
                                                                    Cancel
                                                                </Button>
                                                                <button
                                                                    disabled={isBusy}
                                                                    onClick={() => handleReject(t._id)}
                                                                    className="px-4 py-2 rounded-xl text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-all disabled:opacity-50"
                                                                >
                                                                    {isBusy ? 'Processing…' : 'Confirm Reject'}
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    disabled={isBusy}
                                                                    onClick={() => setConfirmRejectId(t._id)}
                                                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[#F8F6F5] text-[#1A1A1A] hover:bg-red-50 hover:text-red-600 transition-all disabled:opacity-50"
                                                                >
                                                                    <XCircle className="w-4 h-4" />
                                                                    Reject
                                                                </button>
                                                                <button
                                                                    disabled={isBusy}
                                                                    onClick={() => handleApprove(t._id)}
                                                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-[#FF5E14] text-white hover:bg-[#E54D00] transition-all disabled:opacity-50"
                                                                >
                                                                    <CheckCircle2 className="w-4 h-4" />
                                                                    {isBusy ? 'Processing…' : 'Approve'}
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* History section */}
                    {history.length > 0 && (
                        <section>
                            <h2 className="text-lg font-bold text-[#1A1A1A] mb-4">Sales History</h2>
                            <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-[#E8E0DD] text-left text-xs uppercase tracking-wider text-[#89726B]">
                                                <th className="px-3 sm:px-5 py-3 font-semibold whitespace-nowrap">Property</th>
                                                <th className="px-3 sm:px-5 py-3 font-semibold whitespace-nowrap">Buyer</th>
                                                <th className="px-3 sm:px-5 py-3 font-semibold whitespace-nowrap">Amount</th>
                                                <th className="px-3 sm:px-5 py-3 font-semibold whitespace-nowrap">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {history.map((t: any) => (
                                                <tr key={t._id} className="border-b border-[#F0EBE9] last:border-0">
                                                    <td className="px-3 sm:px-5 py-4 text-[#1A1A1A] font-medium truncate max-w-xs whitespace-nowrap">
                                                        {t.property?.title || 'Property unavailable'}
                                                    </td>
                                                    <td className="px-3 sm:px-5 py-4 text-[#89726B] whitespace-nowrap">{t.buyer?.fullName || 'Unknown'}</td>
                                                    <td className="px-3 sm:px-5 py-4 text-[#1A1A1A] font-medium whitespace-nowrap">
                                                        {formatPrice(t.amount)}
                                                    </td>
                                                    <td className="px-3 sm:px-5 py-4 whitespace-nowrap">
                                                        <StatusBadge status={t.status} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
};

export default withAuth(PendingSalesPage, ['VENDOR', 'ADMIN']);
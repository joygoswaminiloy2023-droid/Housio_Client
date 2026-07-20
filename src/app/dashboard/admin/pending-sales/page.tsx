'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { transactionsApi } from '@/lib/services/api';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Skeleton from '@/components/ui/Skeleton';

const readEmail = (val: any) => (typeof val === 'string' ? val : val?.email || '—');
const readTitle = (val: any) => (typeof val === 'string' ? val : val?.title || '—');

const PendingSalesPage: React.FC = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['transactions', 'all'],
        queryFn: () => transactionsApi.getAll(),
    });

    const pending = useMemo(
        () => (data?.transactions || []).filter((t: any) => t.status === 'PENDING'),
        [data]
    );

    const pendingVolume = useMemo(
        () => pending.reduce((sum: number, t: any) => sum + (t.amount || 0), 0),
        [pending]
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />

            <main className="ml-64 p-8">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-[#262626] mb-2">Pending Sales</h1>
                        <p className="text-[#89726B]">Transactions awaiting completion</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {isLoading ? (
                            [1, 2].map((i) => (
                                <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                                    <Skeleton className="h-8 w-24 mb-2" />
                                    <Skeleton className="h-4 w-32" />
                                </div>
                            ))
                        ) : (
                            <>
                                <div className="bg-white rounded-xl p-6 shadow-sm">
                                    <div className="text-3xl font-bold text-[#262626] mb-1">{pending.length}</div>
                                    <div className="text-sm text-[#89726B]">Pending Transactions</div>
                                </div>
                                <div className="bg-white rounded-xl p-6 shadow-sm">
                                    <div className="text-3xl font-bold text-[#262626] mb-1">
                                        ${pendingVolume.toLocaleString()}
                                    </div>
                                    <div className="text-sm text-[#89726B]">Pending Volume</div>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-bold text-[#262626]">Awaiting Completion</h3>
                        </div>

                        {isLoading ? (
                            <div className="p-6 space-y-4">
                                {[1, 2, 3].map((i) => (
                                    <Skeleton key={i} className="h-10 w-full" />
                                ))}
                            </div>
                        ) : pending.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Transaction ID</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Property</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Buyer</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Vendor</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Amount</th>
                                            <th className="text-left py-3 px-4 text-sm font-semibold text-[#262626]">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pending.map((t: any) => (
                                            <tr key={t._id} className="border-b border-gray-100 hover:bg-gray-50">
                                                <td className="py-4 px-4 text-sm font-medium text-[#262626]">
                                                    {String(t._id).slice(-8).toUpperCase()}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-[#262626]">{readTitle(t.property ?? t.propertyId)}</td>
                                                <td className="py-4 px-4 text-sm text-[#89726B]">{readEmail(t.buyer ?? t.userId)}</td>
                                                <td className="py-4 px-4 text-sm text-[#89726B]">{readEmail(t.vendor ?? t.vendorId)}</td>
                                                <td className="py-4 px-4 text-sm font-medium text-[#262626]">
                                                    ${Number(t.amount || 0).toLocaleString()}
                                                </td>
                                                <td className="py-4 px-4 text-sm text-[#89726B]">
                                                    {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-12 text-center text-[#89726B]">No pending sales right now.</div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default withAuth(PendingSalesPage, ['ADMIN']);
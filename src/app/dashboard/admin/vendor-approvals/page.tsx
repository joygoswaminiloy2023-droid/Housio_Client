'use client';

import React from 'react';
import { usePendingVendors, useApproveVendor } from '@/hooks/useUsers';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';

const VendorApprovalsPage: React.FC = () => {
    const { data, isLoading } = usePendingVendors();
    const approveVendor = useApproveVendor();

    const vendors = data?.vendors || [];

    const handleApprove = (id: string) => {
        approveVendor.mutate({ id, status: 'APPROVED' });
    };

    const handleReject = (id: string) => {
        approveVendor.mutate({ id, status: 'REJECTED' });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />

            <main className="ml-64 p-8">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-[#262626] mb-2">Vendor Approvals</h1>
                        <p className="text-[#89726B]">Review vendors waiting to list properties</p>
                    </div>

                    {isLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-white rounded-xl p-6 shadow-sm">
                                    <Skeleton className="h-6 w-1/2 mb-2" />
                                    <Skeleton className="h-4 w-1/3" />
                                </div>
                            ))}
                        </div>
                    ) : vendors.length > 0 ? (
                        <div className="space-y-4">
                            {vendors.map((vendor: any) => (
                                <div key={vendor._id} className="bg-white rounded-xl p-6 shadow-sm flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-[#262626] mb-1">{vendor.fullName}</h3>
                                        <p className="text-sm text-[#89726B]">{vendor.email}</p>
                                        <p className="text-xs text-[#89726B] mt-1">
                                            Registered {new Date(vendor.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            onClick={() => handleApprove(vendor._id)}
                                            disabled={approveVendor.isPending}
                                        >
                                            Approve
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleReject(vendor._id)}
                                            disabled={approveVendor.isPending}
                                        >
                                            Reject
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl p-12 text-center">
                            <h3 className="text-xl font-bold text-[#262626] mb-2">All Caught Up!</h3>
                            <p className="text-[#89726B]">No vendors waiting for approval</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default withAuth(VendorApprovalsPage, ['ADMIN']);
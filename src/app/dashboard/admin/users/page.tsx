/* =========================================
   LUXE AI REAL ESTATE - ADMIN USERS PAGE

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally -- same fix as every other
     page: "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8".
   - Role filter pill row ("flex gap-2") could overflow on narrow
     screens with 4 pills + longer labels. Added "flex-wrap" so pills
     wrap to a second line instead of overflowing horizontally, and
     shrunk padding/font slightly on mobile.
   - The user table already had "overflow-x-auto" -- left that as-is
     since 6 columns (Name/Email/Role/Status/Joined/Actions) plus the
     ban dropdown genuinely need horizontal scroll room on a phone.
     Tightened cell padding on mobile so more is visible before
     scrolling, and added "whitespace-nowrap" so cells don't wrap
     awkwardly mid-scroll.
   - Section/header padding reduced on mobile (p-8 -> p-4 sm:p-6 lg:p-8
     via <main>, mb-8 -> mb-6 sm:mb-8).
   ========================================= */

'use client';

import React, { useMemo, useState } from 'react';
import { useUsers, useBlockUser, useUnblockUser, useDeleteUser } from '@/hooks/useUsers';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';

type RoleFilter = 'ALL' | 'USER' | 'VENDOR' | 'ADMIN';

const BAN_OPTIONS = [
    { label: '1 hour', hours: 1 },
    { label: '24 hours', hours: 24 },
    { label: '7 days', hours: 24 * 7 },
    { label: '30 days', hours: 24 * 30 },
    { label: 'Permanent', hours: undefined },
];

const UsersPage: React.FC = () => {
    const { data, isLoading } = useUsers();
    const blockUser = useBlockUser();
    const unblockUser = useUnblockUser();
    const deleteUser = useDeleteUser();

    const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
    const [openBanMenuFor, setOpenBanMenuFor] = useState<string | null>(null);

    const users = data?.users || [];

    const filteredUsers = useMemo(() => {
        if (roleFilter === 'ALL') return users;
        return users.filter((u: any) => u.role === roleFilter);
    }, [users, roleFilter]);

    const getStatusBadge = (user: any) => {
        if (!user.isBanned) {
            return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full whitespace-nowrap">Active</span>;
        }
        if (user.bannedUntil) {
            const until = new Date(user.bannedUntil);
            const stillActive = until > new Date();
            return stillActive ? (
                <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full whitespace-nowrap">
                    Banned until {until.toLocaleDateString()} {until.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            ) : (
                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full whitespace-nowrap">Active</span>
            );
        }
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full whitespace-nowrap">Banned (permanent)</span>;
    };

    const getRoleBadge = (user: any) => {
        const base = 'px-2 py-1 text-xs font-medium rounded-full whitespace-nowrap';
        if (user.role === 'ADMIN') return <span className={`${base} bg-purple-100 text-purple-800`}>Admin</span>;
        if (user.role === 'VENDOR') {
            const statusColor =
                user.vendorStatus === 'APPROVED'
                    ? 'bg-blue-100 text-blue-800'
                    : user.vendorStatus === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800';
            return (
                <div className="flex flex-col gap-1">
                    <span className={`${base} bg-blue-100 text-blue-800 w-fit`}>Vendor</span>
                    <span className={`${base} ${statusColor} w-fit`}>{user.vendorStatus || 'PENDING'}</span>
                </div>
            );
        }
        return <span className={`${base} bg-gray-100 text-gray-800`}>User</span>;
    };

    const handleBan = (id: string, hours?: number) => {
        blockUser.mutate({ id, durationHours: hours });
        setOpenBanMenuFor(null);
    };

    const handleUnblock = (id: string) => {
        unblockUser.mutate(id);
    };

    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`Delete ${name}? This cannot be undone.`)) {
            deleteUser.mutate(id);
        }
    };

    const filters: { label: string; value: RoleFilter }[] = [
        { label: 'All', value: 'ALL' },
        { label: 'Users', value: 'USER' },
        { label: 'Vendors', value: 'VENDOR' },
        { label: 'Admins', value: 'ADMIN' },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <SidebarDashboard />

            {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
            <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
                <div className="max-w-6xl mx-auto">
                    <div className="mb-6 sm:mb-8">
                        {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Users</h1>
                        <p className="text-[#89726B] text-sm sm:text-base">Manage buyers, vendors, and admins</p>
                    </div>

                    {/* CHANGED: added flex-wrap so pills wrap instead of overflowing on narrow screens */}
                    <div className="flex flex-wrap gap-2 mb-6">
                        {filters.map((f) => (
                            <button
                                key={f.value}
                                onClick={() => setRoleFilter(f.value)}
                                className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${roleFilter === f.value
                                    ? 'bg-[#FF5E14] text-white'
                                    : 'bg-white text-[#262626] hover:bg-gray-100'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        {isLoading ? (
                            <div className="p-4 sm:p-6 space-y-4">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} className="h-14 w-full" />
                                ))}
                            </div>
                        ) : filteredUsers.length > 0 ? (
                            /* Table already scrolls horizontally via overflow-x-auto --
                               left as-is, tightened cell padding + added whitespace-nowrap
                               so cells don't wrap awkwardly while scrolling on mobile */
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Name</th>
                                            <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Email</th>
                                            <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Role</th>
                                            <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Status</th>
                                            <th className="text-left py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Joined</th>
                                            <th className="text-right py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#262626] whitespace-nowrap">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredUsers.map((user: any) => (
                                            <tr key={user._id} className="border-b border-gray-100 hover:bg-gray-50">
                                                <td className="py-4 px-3 sm:px-4 text-sm font-medium text-[#262626] whitespace-nowrap">{user.fullName}</td>
                                                <td className="py-4 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">{user.email}</td>
                                                <td className="py-4 px-3 sm:px-4">{getRoleBadge(user)}</td>
                                                <td className="py-4 px-3 sm:px-4">{getStatusBadge(user)}</td>
                                                <td className="py-4 px-3 sm:px-4 text-sm text-[#89726B] whitespace-nowrap">
                                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                                                </td>
                                                <td className="py-4 px-3 sm:px-4">
                                                    <div className="flex items-center justify-end gap-2 relative">
                                                        {user.role !== 'ADMIN' && (
                                                            <>
                                                                {user.isBanned ? (
                                                                    <Button
                                                                        size="sm"
                                                                        variant="outline"
                                                                        onClick={() => handleUnblock(user._id)}
                                                                        disabled={unblockUser.isPending}
                                                                    >
                                                                        Unblock
                                                                    </Button>
                                                                ) : (
                                                                    <div className="relative">
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                setOpenBanMenuFor(openBanMenuFor === user._id ? null : user._id)
                                                                            }
                                                                            disabled={blockUser.isPending}
                                                                        >
                                                                            Ban
                                                                        </Button>
                                                                        {openBanMenuFor === user._id && (
                                                                            <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                                                                                {BAN_OPTIONS.map((opt) => (
                                                                                    <button
                                                                                        key={opt.label}
                                                                                        onClick={() => handleBan(user._id, opt.hours)}
                                                                                        className="w-full text-left px-4 py-2 text-sm text-[#262626] hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                                                                                    >
                                                                                        {opt.label}
                                                                                    </button>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() => handleDelete(user._id, user.fullName)}
                                                                    disabled={deleteUser.isPending}
                                                                >
                                                                    Delete
                                                                </Button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-8 sm:p-12 text-center text-[#89726B]">No users found.</div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default withAuth(UsersPage, ['ADMIN']);
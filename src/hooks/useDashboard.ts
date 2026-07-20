import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardApi, usersApi } from '@/lib/services/api';

export function useDashboardStats() {
    return useQuery({
        queryKey: ['dashboard', 'admin-stats'],
        queryFn: () => dashboardApi.getStats(),
        staleTime: 60 * 1000,
    });
}

export function useVendorStats() {
    return useQuery({
        queryKey: ['dashboard', 'vendor-stats'],
        queryFn: () => dashboardApi.getVendorStats(),
        staleTime: 60 * 1000,
    });
}

export function useRevenueChart() {
    return useQuery({
        queryKey: ['dashboard', 'revenue-chart'],
        queryFn: () => dashboardApi.getRevenueChart(),
        staleTime: 5 * 60 * 1000,
    });
}

export function useSalesBreakdown() {
    return useQuery({
        queryKey: ['dashboard', 'sales-breakdown'],
        queryFn: () => dashboardApi.getSalesBreakdown(),
        staleTime: 5 * 60 * 1000,
    });
}

export function usePendingVendors() {
    return useQuery({
        queryKey: ['users', 'pending-vendors'],
        queryFn: () => usersApi.getPendingVendors(),
        staleTime: 30 * 1000,
    });
}

export function useVendorApprovalActions() {
    const queryClient = useQueryClient();

    const setStatus = useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
            usersApi.approveVendor(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users', 'pending-vendors'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard', 'admin-stats'] });
        },
    });

    return { setStatus };
}
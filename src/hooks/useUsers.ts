import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/services/api';

export function useUsers() {
    return useQuery({
        queryKey: ['users'],
        queryFn: () => usersApi.getAll(),
    });
}

export function usePendingVendors() {
    return useQuery({
        queryKey: ['users', 'vendors', 'pending'],
        queryFn: () => usersApi.getPendingVendors(),
    });
}

export function useApproveVendor() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
            usersApi.approveVendor(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users', 'vendors', 'pending'] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });
}

export function useBlockUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, durationHours }: { id: string; durationHours?: number }) =>
            usersApi.blockUser(id, durationHours),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    });
}

export function useUnblockUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => usersApi.unblockUser(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    });
}

export function useDeleteUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => usersApi.deleteUser(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    });
}
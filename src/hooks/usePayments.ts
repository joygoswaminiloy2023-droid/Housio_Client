/* =========================================
   LUXE AI REAL ESTATE - PAYMENTS HOOK
   ========================================= */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { stripeApi } from '@/lib/services/api';

export function useCreateCheckoutSession() {
    return useMutation({
        mutationFn: (propertyId: string) => stripeApi.createCheckoutSession(propertyId),
    });
}

export function useConfirmPayment() {
    return useMutation({
        mutationFn: (paymentIntentId: string) => stripeApi.confirmPayment(paymentIntentId),
    });
}

export function useTransactions() {
    return useQuery({
        queryKey: ['transactions'],
        queryFn: () => stripeApi.getTransactions(),
    });
}

export function useApproveTransaction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (transactionId: string) => stripeApi.approveTransaction(transactionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['vendor-stats'] });
        },
    });
}

export function useRejectTransaction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (transactionId: string) => stripeApi.rejectTransaction(transactionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['vendor-stats'] });
        },
    });
}
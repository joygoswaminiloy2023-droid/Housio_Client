import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '@/lib/services/api';

/**
 * All reviews for a given property.
 */
export function useReviews(propertyId: string) {
    return useQuery({
        queryKey: ['reviews', propertyId],
        queryFn: () => reviewsApi.getByProperty(propertyId),
        enabled: !!propertyId,
    });
}

/**
 * Latest reviews across all properties, for the homepage feed.
 */
export function useRecentReviews(limit: number = 6) {
    return useQuery({
        queryKey: ['reviews', 'recent', limit],
        queryFn: () => reviewsApi.getRecent(limit),
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Whether the current user is eligible to leave a review on this property
 * (e.g. must have a vendor-approved purchase, and not have reviewed already).
 */
export function useReviewEligibility(propertyId: string) {
    return useQuery({
        queryKey: ['review-eligibility', propertyId],
        queryFn: () => reviewsApi.checkEligibility(propertyId),
        enabled: !!propertyId,
    });
}

/**
 * Submit a new review. Invalidates both the review list and the eligibility
 * check for that property so the UI updates immediately after posting.
 */
export function useCreateReview() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { propertyId: string; rating: number; comment: string }) =>
            reviewsApi.create(data),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['reviews', variables.propertyId] });
            queryClient.invalidateQueries({ queryKey: ['review-eligibility', variables.propertyId] });
        },
    });
}

/**
 * Delete a review (e.g. from an admin panel or the review author).
 */
export function useDeleteReview(propertyId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (reviewId: string) => reviewsApi.delete(reviewId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reviews', propertyId] });
            queryClient.invalidateQueries({ queryKey: ['review-eligibility', propertyId] });
        },
    });
}
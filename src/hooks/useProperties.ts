/* =========================================
   LUXE AI REAL ESTATE - PROPERTIES HOOK
   ========================================= */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { propertiesApi } from '@/lib/services/api';
import type { Property, PropertyFilters } from '@/lib/types';

export function useProperties(filters?: PropertyFilters) {
  return useQuery({
    queryKey: ['properties', filters],
    queryFn: () => propertiesApi.getAll(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ['property', id],
    queryFn: () => propertiesApi.getById(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Vendor's own properties, any status — this is what "My Properties" needs.
// Was previously missing entirely; nothing called
// GET /api/properties/vendor/mine even though the backend route existed.
export function useVendorProperties(status?: string) {
  return useQuery({
    queryKey: ['vendor-properties', status],
    queryFn: () => propertiesApi.getMine(status),
    staleTime: 60 * 1000, // 1 minute - vendor wants to see fresh status changes
  });
}

export function useSavedProperties() {
  return useQuery({
    queryKey: ['saved-properties'],
    queryFn: () => propertiesApi.getSaved(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useToggleSave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => propertiesApi.toggleSave(id),
    onSuccess: (data, id) => {
      // Update the single-property cache immediately so isSaved reflects
      // right away on the details page — no waiting on a refetch.
      queryClient.setQueryData<{ success: boolean; property: any } | undefined>(
        ['property', id],
        (old) => {
          if (!old?.property) return old;
          return {
            ...old,
            property: { ...old.property, isSaved: data.isSaved },
          };
        }
      );

      // This key was missing before — without it, useProperty(id) on the
      // details page never knew to refetch after a toggle.
      queryClient.invalidateQueries({ queryKey: ['property', id] });
      queryClient.invalidateQueries({ queryKey: ['saved-properties'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => propertiesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-properties'] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Property> }) =>
      propertiesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['property'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-properties'] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => propertiesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-properties'] });
    },
  });
}

export function useApproveProperty() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      propertiesApi.approve(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      queryClient.invalidateQueries({ queryKey: ['pending-properties'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-properties'] });
    },
  });
}
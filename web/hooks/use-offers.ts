'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { OfferDto } from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

export function useApplicationOffers(applicationId: string) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['offers', currentWorkspace.id, applicationId],
    queryFn: () => api.get<OfferDto[]>(`/api/v1/applications/${applicationId}/offers`),
    enabled: Boolean(applicationId),
  });
}

/** Offer changes also move the candidate's stage and timeline, so refresh those views too. */
function useInvalidateOffers() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  return () => {
    for (const key of ['offers', 'candidate', 'application', 'timeline', 'candidates', 'analytics']) {
      qc.invalidateQueries({ queryKey: [key, currentWorkspace.id] });
    }
  };
}

export function useOfferMutations(applicationId: string) {
  const invalidate = useInvalidateOffers();
  return {
    create: useMutation({
      mutationFn: (input: Record<string, unknown>) => api.post<OfferDto>(`/api/v1/applications/${applicationId}/offers`, input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, ...patch }: Record<string, unknown> & { id: string }) => api.patch<OfferDto>(`/api/v1/offers/${id}`, patch),
      onSuccess: invalidate,
    }),
    send: useMutation({ mutationFn: (id: string) => api.post<OfferDto>(`/api/v1/offers/${id}/send`), onSuccess: invalidate }),
    rescind: useMutation({ mutationFn: (id: string) => api.post<OfferDto>(`/api/v1/offers/${id}/rescind`), onSuccess: invalidate }),
  };
}

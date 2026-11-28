'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateGdprRequestInput, GdprRequestListDto } from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

export function useGdprRequests(page = 1) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['gdpr-requests', currentWorkspace.id, page],
    queryFn: () => api.get<GdprRequestListDto>(`/api/v1/gdpr-requests?page=${page}&limit=20`),
    // Erasure runs in the background, so keep the list fresh while anything is still in flight.
    refetchInterval: (q) => (q.state.data?.items.some((r) => r.status === 'PENDING' || r.status === 'PROCESSING') ? 4000 : false),
  });
}

export function useGdprMutations() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  const invalidate = () => {
    for (const key of ['gdpr-requests', 'candidates', 'candidate', 'application']) {
      qc.invalidateQueries({ queryKey: [key, currentWorkspace.id] });
    }
  };
  return {
    request: useMutation({
      mutationFn: ({ candidateId, ...input }: CreateGdprRequestInput & { candidateId: string }) =>
        api.post<{ id: string }>(`/api/v1/candidates/${candidateId}/gdpr-requests`, input),
      onSuccess: invalidate,
    }),
    retry: useMutation({ mutationFn: (id: string) => api.post<{ retried: boolean }>(`/api/v1/gdpr-requests/${id}/retry`), onSuccess: invalidate }),
    /** Fetches the bundle for download. Nothing is cached: it holds personal data. */
    exportData: useMutation({ mutationFn: (candidateId: string) => api.get<Record<string, unknown>>(`/api/v1/candidates/${candidateId}/data-export`) }),
  };
}

/** Saves a JSON object as a file in the browser. */
export function downloadJson(data: unknown, fileName: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

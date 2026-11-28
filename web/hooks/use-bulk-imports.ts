'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BulkImportColumnMapping, BulkImportDto, BulkImportUploadDto } from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

const BASE = '/api/v1/bulk-imports';

/** Polls while the import is being checked or processed in the background. */
export function useBulkImport(id: string | null) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['bulk-import', currentWorkspace.id, id],
    queryFn: () => api.get<BulkImportDto>(`${BASE}/${id}`),
    enabled: Boolean(id),
    refetchInterval: (q) => (q.state.data && ['VALIDATING', 'PROCESSING'].includes(q.state.data.status) ? 1500 : false),
  });
}

export function useBulkImportMutations() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  const refresh = (dto: BulkImportDto) => {
    qc.setQueryData(['bulk-import', currentWorkspace.id, dto.id], dto);
    // A finished import changes the candidates and jobs lists.
    if (dto.status === 'COMPLETED') for (const key of ['candidates', 'jobs']) qc.invalidateQueries({ queryKey: [key, currentWorkspace.id] });
  };
  return {
    upload: useMutation({
      mutationFn: (input: { file: File; entityType: 'candidate' | 'job'; jobId?: string }) => {
        const form = new FormData();
        form.append('entityType', input.entityType);
        if (input.jobId) form.append('jobId', input.jobId);
        form.append('file', input.file);
        return api.post<BulkImportUploadDto>(BASE, form);
      },
      onSuccess: (res) => refresh(res.bulkImport),
    }),
    mapColumns: useMutation({
      mutationFn: ({ id, mapping }: { id: string; mapping: BulkImportColumnMapping }) => api.patch<BulkImportDto>(`${BASE}/${id}/mapping`, mapping),
      onSuccess: refresh,
    }),
    commit: useMutation({ mutationFn: (id: string) => api.post<BulkImportDto>(`${BASE}/${id}/commit`), onSuccess: refresh }),
    errorReport: useMutation({ mutationFn: (id: string) => api.get<{ url: string | null }>(`${BASE}/${id}/error-report`) }),
  };
}

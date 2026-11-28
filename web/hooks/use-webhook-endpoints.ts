'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateWebhookEndpointInput,
  UpdateWebhookEndpointInput,
  WebhookDeliveryDto,
  WebhookEndpointDto,
  WebhookTestResultDto,
} from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

const BASE = '/api/v1/webhook-endpoints';

export function useWebhookEndpoints(enabled = true) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['webhook-endpoints', currentWorkspace.id],
    queryFn: () => api.get<WebhookEndpointDto[]>(BASE),
    enabled,
  });
}

export function useWebhookDeliveries(endpointId: string | null) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['webhook-deliveries', currentWorkspace.id, endpointId],
    queryFn: () => api.get<WebhookDeliveryDto[]>(`${BASE}/${endpointId}/deliveries?limit=50`),
    enabled: Boolean(endpointId),
  });
}

export function useWebhookMutations() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['webhook-endpoints', currentWorkspace.id] });
    qc.invalidateQueries({ queryKey: ['webhook-deliveries', currentWorkspace.id] });
  };
  return {
    /** The response carries the signing secret once; show it to the user and never store it. */
    create: useMutation({
      mutationFn: (input: CreateWebhookEndpointInput) => api.post<WebhookEndpointDto & { secret: string }>(BASE, input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, ...patch }: UpdateWebhookEndpointInput & { id: string }) => api.patch<WebhookEndpointDto>(`${BASE}/${id}`, patch),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (id: string) => api.del<{ deleted: boolean }>(`${BASE}/${id}`), onSuccess: invalidate }),
    rotate: useMutation({ mutationFn: (id: string) => api.post<{ secret: string }>(`${BASE}/${id}/rotate-secret`), onSuccess: invalidate }),
    test: useMutation({ mutationFn: (id: string) => api.post<WebhookTestResultDto>(`${BASE}/${id}/test`), onSuccess: invalidate }),
  };
}

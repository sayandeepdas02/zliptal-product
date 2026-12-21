'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApiKeyDto,
  CreateApiKeyInput,
  CreatedApiKeyDto,
  DeviceApproveInput,
  DevicePendingDto,
} from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

export function useApiKeys() {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['api-keys', currentWorkspace.id],
    queryFn: () => api.get<ApiKeyDto[]>('/api/v1/api-keys'),
  });
}

export function useApiKeyMutations() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['api-keys', currentWorkspace.id] });
  return {
    /** The response carries the token once; show it and never store it. */
    create: useMutation({
      mutationFn: (input: CreateApiKeyInput) => api.post<CreatedApiKeyDto>('/api/v1/api-keys', input),
      onSuccess: invalidate,
    }),
    revoke: useMutation({
      mutationFn: (id: string) => api.del<{ revoked: boolean }>(`/api/v1/api-keys/${id}`),
      onSuccess: invalidate,
    }),
  };
}

export function lookupDeviceCode(userCode: string) {
  return api.get<DevicePendingDto>(`/api/v1/oauth/device/lookup?userCode=${encodeURIComponent(userCode)}`);
}

export function approveDevice(input: DeviceApproveInput) {
  return api.post<{ starterCredits: number }>('/api/v1/oauth/device/approve', input);
}

export function denyDevice(userCode: string) {
  return api.post<{ denied: boolean }>('/api/v1/oauth/device/deny', { userCode });
}

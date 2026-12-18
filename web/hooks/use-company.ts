'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CompanyProfileDto, UpdateCompanyInput } from '@/lib/shared';
import { api } from '@/lib/api-client';

/** The company's public identity (name, logo, careers URL). Shared by every workspace of the account. */
export function useCompany() {
  return useQuery({ queryKey: ['company'], queryFn: () => api.get<CompanyProfileDto>('/api/v1/company') });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateCompanyInput) => api.patch<CompanyProfileDto>('/api/v1/company', input),
    onSuccess: (company) => queryClient.setQueryData(['company'], company),
  });
}

export function useUploadCompanyLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.set('logo', file);
      return api.post<CompanyProfileDto>('/api/v1/company/logo', fd);
    },
    onSuccess: (company) => queryClient.setQueryData(['company'], company),
  });
}

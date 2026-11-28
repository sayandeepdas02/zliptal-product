'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  ApplicationFeedbackDto,
  CreateScorecardInput,
  FeedbackDto,
  InterviewDto,
  MyInterviewDto,
  ScheduleInterviewInput,
  ScorecardDto,
  SubmitFeedbackInput,
  UpdateInterviewInput,
  UpdateScorecardInput,
} from '@/lib/shared';
import { api } from '@/lib/api-client';
import { useWorkspace } from '@/components/providers/workspace-provider';

export function useScorecards() {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['scorecards', currentWorkspace.id],
    queryFn: () => api.get<ScorecardDto[]>('/api/v1/scorecards'),
  });
}

export function useScorecardMutations() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['scorecards', currentWorkspace.id] });
  return {
    create: useMutation({ mutationFn: (i: CreateScorecardInput) => api.post<ScorecardDto>('/api/v1/scorecards', i), onSuccess: invalidate }),
    update: useMutation({
      mutationFn: ({ id, ...patch }: UpdateScorecardInput & { id: string }) => api.patch<ScorecardDto>(`/api/v1/scorecards/${id}`, patch),
      onSuccess: invalidate,
    }),
    remove: useMutation({ mutationFn: (id: string) => api.del<void>(`/api/v1/scorecards/${id}`), onSuccess: invalidate }),
  };
}

export function useApplicationInterviews(applicationId: string) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['interviews', currentWorkspace.id, applicationId],
    queryFn: () => api.get<InterviewDto[]>(`/api/v1/applications/${applicationId}/interviews`),
    enabled: Boolean(applicationId),
  });
}

export function useApplicationFeedback(applicationId: string) {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['interview-feedback', currentWorkspace.id, applicationId],
    queryFn: () => api.get<ApplicationFeedbackDto>(`/api/v1/applications/${applicationId}/feedback`),
    enabled: Boolean(applicationId),
  });
}

export function useMyInterviews() {
  const { currentWorkspace } = useWorkspace();
  return useQuery({
    queryKey: ['my-interviews', currentWorkspace.id],
    queryFn: () => api.get<MyInterviewDto[]>('/api/v1/interviews/mine'),
  });
}

/** Mutations that touch interviews/feedback refresh every view that shows them. */
function useInvalidateInterviews() {
  const qc = useQueryClient();
  const { currentWorkspace } = useWorkspace();
  return () => {
    for (const key of ['interviews', 'interview-feedback', 'my-interviews']) {
      qc.invalidateQueries({ queryKey: [key, currentWorkspace.id] });
    }
  };
}

export function useScheduleInterview(applicationId: string) {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: (i: ScheduleInterviewInput) => api.post<InterviewDto>(`/api/v1/applications/${applicationId}/interviews`, i),
    onSuccess: invalidate,
  });
}

export function useUpdateInterview() {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: ({ id, ...patch }: UpdateInterviewInput & { id: string }) => api.patch<InterviewDto>(`/api/v1/interviews/${id}`, patch),
    onSuccess: invalidate,
  });
}

export function useSubmitFeedback() {
  const invalidate = useInvalidateInterviews();
  return useMutation({
    mutationFn: ({ interviewId, ...input }: SubmitFeedbackInput & { interviewId: string }) =>
      api.post<FeedbackDto>(`/api/v1/interviews/${interviewId}/feedback`, input),
    onSuccess: invalidate,
  });
}

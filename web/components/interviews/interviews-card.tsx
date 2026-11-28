'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarClock, MapPin } from 'lucide-react';
import type { InterviewDto } from '@/lib/shared';
import { useApplicationFeedback, useApplicationInterviews, useUpdateInterview } from '@/hooks/use-interviews';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/sonner';
import { FeedbackDialog, RECOMMENDATION_LABEL } from './feedback-dialog';
import { ScheduleInterviewDialog, TYPE_LABEL } from './schedule-dialog';

/** Interviews + panel feedback for one application, on the candidate profile. */
export function InterviewsCard({ applicationId }: { applicationId: string }) {
  const { currentWorkspace, user } = useWorkspace();
  const canManage = currentWorkspace.role !== 'viewer';
  const { data: interviews, isLoading } = useApplicationInterviews(applicationId);
  const { data: feedback } = useApplicationFeedback(applicationId);
  const update = useUpdateInterview();
  const [scheduling, setScheduling] = useState(false);
  const [giving, setGiving] = useState<InterviewDto | null>(null);

  const act = (id: string, status: 'COMPLETED' | 'CANCELLED') =>
    update.mutate({ id, status }, { onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not update interview') });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Interviews</CardTitle>
        {canManage && <Button size="sm" variant="outline" onClick={() => setScheduling(true)}>Schedule</Button>}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : (interviews ?? []).length === 0 ? (
          <p className="py-3 text-center text-sm text-muted-foreground">No interviews yet. Schedule one to collect structured feedback from your panel.</p>
        ) : (
          <ul className="space-y-3">
            {interviews!.map((iv) => {
              const mine = iv.interviewers.find((i) => i.userId === user.id);
              return (
                <li key={iv.id} className="rounded-lg border border-border p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{iv.title}</span>
                    <Badge variant="muted">{TYPE_LABEL[iv.type]}</Badge>
                    {iv.status !== 'SCHEDULED' && <Badge variant="outline">{iv.status === 'COMPLETED' ? 'Completed' : 'Cancelled'}</Badge>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" />{format(new Date(iv.scheduledAt), 'EEE d MMM, h:mm a')} · {iv.durationMinutes} min</span>
                    {iv.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{iv.location}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {iv.interviewers.map((p) => (
                      <span key={p.userId} className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                        {p.name} {iv.status !== 'CANCELLED' && (p.hasSubmitted ? '✓' : '· pending')}
                      </span>
                    ))}
                  </div>
                  {iv.status !== 'CANCELLED' && (
                    <div className="mt-2 flex gap-2">
                      {mine && <Button size="sm" onClick={() => setGiving(iv)}>{mine.hasSubmitted ? 'Edit feedback' : 'Submit feedback'}</Button>}
                      {canManage && iv.status === 'SCHEDULED' && (
                        <>
                          <Button size="sm" variant="outline" onClick={() => act(iv.id, 'COMPLETED')}>Mark completed</Button>
                          <Button size="sm" variant="ghost" onClick={() => act(iv.id, 'CANCELLED')}>Cancel</Button>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {feedback && feedback.feedback.length > 0 && (
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Feedback ({feedback.summary.total})</span>
              <span>
                {feedback.summary.averageScore != null && <>Average {feedback.summary.averageScore}/4</>}
                {feedback.summary.pendingCount > 0 && <> · {feedback.summary.pendingCount} pending</>}
              </span>
            </div>
            {feedback.feedback.map((f) => (
              <div key={f.id} className="rounded-lg bg-secondary/50 p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{f.interviewerName} <span className="font-normal text-muted-foreground">· {f.interviewTitle}</span></span>
                  <Badge variant={f.recommendation.endsWith('YES') ? 'primary' : 'muted'}>{RECOMMENDATION_LABEL[f.recommendation]}</Badge>
                </div>
                {f.ratings.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5 text-xs">
                    {f.ratings.map((r) => (
                      <li key={r.attributeId}><span className="font-medium">{r.attributeName}</span>: {r.rating}/4{r.note && <span className="text-muted-foreground"> — {r.note}</span>}</li>
                    ))}
                  </ul>
                )}
                {f.summary && <p className="mt-1.5 whitespace-pre-wrap text-sm">{f.summary}</p>}
              </div>
            ))}
          </div>
        )}
      </CardContent>
      {canManage && <ScheduleInterviewDialog applicationId={applicationId} open={scheduling} onOpenChange={setScheduling} />}
      {giving && <FeedbackDialog key={giving.id} interview={giving} open onOpenChange={(o) => !o && setGiving(null)} />}
    </Card>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { CalendarClock } from 'lucide-react';
import type { MyInterviewDto } from '@/lib/shared';
import { useMyInterviews } from '@/hooks/use-interviews';
import { useWorkspace } from '@/components/providers/workspace-provider';
import { FeedbackDialog } from '@/components/interviews/feedback-dialog';
import { TYPE_LABEL } from '@/components/interviews/schedule-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

/** The interviewer's inbox: interviews they are on, with feedback still owed first. */
export default function InterviewsPage() {
  const { user } = useWorkspace();
  const { data, isLoading } = useMyInterviews();
  const [giving, setGiving] = useState<MyInterviewDto | null>(null);
  const due = (data ?? []).filter((i) => i.feedbackDue);
  const rest = (data ?? []).filter((i) => !i.feedbackDue);

  const row = (iv: MyInterviewDto) => (
    <Card key={iv.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium">{iv.title}</span>
          <Badge variant="muted">{TYPE_LABEL[iv.type]}</Badge>
          {iv.feedbackDue && <Badge variant="primary">Feedback due</Badge>}
        </div>
        <div className="mt-0.5 text-sm text-muted-foreground">
          <Link href={`/app/candidates/${iv.candidateId}`} className="hover:underline">{iv.candidateName}</Link> · {iv.jobTitle}
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">{format(new Date(iv.scheduledAt), 'EEE d MMM, h:mm a')} · {iv.durationMinutes} min{iv.location && ` · ${iv.location}`}</div>
      </div>
      <Button size="sm" variant={iv.feedbackDue ? 'default' : 'outline'} onClick={() => setGiving(iv)}>
        {iv.interviewers.find((p) => p.userId === user.id)?.hasSubmitted ? 'Edit feedback' : 'Submit feedback'}
      </Button>
    </Card>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-page-title">Interviews</h1>
      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : (data ?? []).length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="size-6" />}
          title="No interviews assigned to you"
          description="When a recruiter adds you to an interview panel it shows up here, with the scorecard to fill in afterwards."
        />
      ) : (
        <>
          {due.length > 0 && <section className="space-y-2"><h2 className="text-sm font-semibold">Feedback due</h2>{due.map(row)}</section>}
          {rest.length > 0 && <section className="space-y-2"><h2 className="text-sm font-semibold">Upcoming and submitted</h2>{rest.map(row)}</section>}
        </>
      )}
      {giving && <FeedbackDialog key={giving.id} interview={giving} open onOpenChange={(o) => !o && setGiving(null)} />}
    </div>
  );
}

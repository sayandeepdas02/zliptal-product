'use client';

import { useState } from 'react';
import { INTERVIEW_TYPES, type InterviewType } from '@/lib/shared';
import { useScheduleInterview, useScorecards } from '@/hooks/use-interviews';
import { useWorkspaceMembers } from '@/hooks/use-workspace-members';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

export const TYPE_LABEL: Record<InterviewType, string> = {
  PHONE_SCREEN: 'Phone screen',
  TECHNICAL: 'Technical',
  ONSITE: 'Onsite',
  CULTURE: 'Culture',
  HIRING_MANAGER: 'Hiring manager',
  OTHER: 'Other',
};

const NO_SCORECARD = '__none__';

export function ScheduleInterviewDialog({ applicationId, open, onOpenChange }: { applicationId: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const schedule = useScheduleInterview(applicationId);
  const { data: members } = useWorkspaceMembers();
  const { data: scorecards } = useScorecards();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<InterviewType>('TECHNICAL');
  const [when, setWhen] = useState('');
  const [duration, setDuration] = useState('45');
  const [location, setLocation] = useState('');
  const [scorecardId, setScorecardId] = useState(NO_SCORECARD);
  const [interviewers, setInterviewers] = useState<string[]>([]);

  const valid = title.trim() && when && interviewers.length > 0 && Number(duration) >= 5;

  const onSubmit = () => {
    schedule.mutate(
      {
        title: title.trim(),
        type,
        // datetime-local is the viewer's local time; send an absolute instant.
        scheduledAt: new Date(when).toISOString(),
        durationMinutes: Number(duration),
        location,
        interviewerIds: interviewers,
        scorecardId: scorecardId === NO_SCORECARD ? null : scorecardId,
        notes: '',
      },
      {
        onSuccess: () => {
          toast.success('Interview scheduled');
          onOpenChange(false);
          setTitle('');
          setWhen('');
          setInterviewers([]);
        },
        onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not schedule interview'),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule interview</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Title" htmlFor="iv-title" required>
            <Input id="iv-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Technical screen" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <Select value={type} onValueChange={(v) => setType(v as InterviewType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INTERVIEW_TYPES.map((t) => <SelectItem key={t} value={t}>{TYPE_LABEL[t]}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Duration (minutes)" htmlFor="iv-dur">
              <Input id="iv-dur" type="number" min={5} max={480} value={duration} onChange={(e) => setDuration(e.target.value)} />
            </Field>
          </div>
          <Field label="Date and time" htmlFor="iv-when" required>
            <Input id="iv-when" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </Field>
          <Field label="Location or meeting link" htmlFor="iv-loc">
            <Input id="iv-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="https://meet.example.com/…" />
          </Field>
          <Field label="Scorecard">
            <Select value={scorecardId} onValueChange={setScorecardId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_SCORECARD}>No scorecard (recommendation only)</SelectItem>
                {(scorecards ?? []).map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Interviewers" required>
            <div className="flex flex-wrap gap-1.5">
              {(members ?? []).map((m) => {
                const on = interviewers.includes(m.userId);
                return (
                  <button
                    key={m.userId}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setInterviewers((cur) => (on ? cur.filter((x) => x !== m.userId) : [...cur, m.userId]))}
                    className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition-colors', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary')}
                  >
                    {m.user.name}
                  </button>
                );
              })}
            </div>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} disabled={!valid} loading={schedule.isPending}>Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

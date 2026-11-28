'use client';

import { useState } from 'react';
import { RECOMMENDATIONS, type InterviewDto, type Recommendation } from '@/lib/shared';
import { useSubmitFeedback } from '@/hooks/use-interviews';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

export const RECOMMENDATION_LABEL: Record<Recommendation, string> = {
  STRONG_NO: 'Strong no',
  NO: 'No',
  YES: 'Yes',
  STRONG_YES: 'Strong yes',
};

export function FeedbackDialog({ interview, open, onOpenChange }: { interview: InterviewDto; open: boolean; onOpenChange: (o: boolean) => void }) {
  const submit = useSubmitFeedback();
  const [ratings, setRatings] = useState<Record<string, { rating: number; note: string }>>({});
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [summary, setSummary] = useState('');

  const onSubmit = () => {
    if (!recommendation) return;
    submit.mutate(
      {
        interviewId: interview.id,
        recommendation,
        summary,
        ratings: Object.entries(ratings).map(([attributeId, r]) => ({ attributeId, rating: r.rating, note: r.note })),
      },
      {
        onSuccess: () => {
          toast.success('Feedback submitted');
          onOpenChange(false);
        },
        onError: (e) => toast.error(e instanceof Error ? e.message : 'Could not submit feedback'),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Feedback: {interview.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {interview.scorecardAttributes.map((a) => {
            const current = ratings[a.id];
            return (
              <div key={a.id} className="space-y-1.5">
                <div className="text-sm font-medium">{a.name}</div>
                {a.description && <p className="text-xs text-muted-foreground">{a.description}</p>}
                <div className="flex gap-1.5" role="radiogroup" aria-label={`${a.name} rating`}>
                  {[1, 2, 3, 4].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={current?.rating === n}
                      onClick={() => setRatings((r) => ({ ...r, [a.id]: { rating: n, note: r[a.id]?.note ?? '' } }))}
                      className={cn(
                        'size-9 rounded-md border text-sm font-medium transition-colors',
                        current?.rating === n ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary',
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {current && (
                  <Input
                    placeholder="Evidence or notes (optional)"
                    value={current.note}
                    onChange={(e) => setRatings((r) => ({ ...r, [a.id]: { ...r[a.id], note: e.target.value } }))}
                  />
                )}
              </div>
            );
          })}
          <Field label="Overall recommendation" required>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Overall recommendation">
              {RECOMMENDATIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={recommendation === r}
                  onClick={() => setRecommendation(r)}
                  className={cn(
                    'rounded-md border px-2 py-2 text-xs font-medium transition-colors',
                    recommendation === r ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary',
                  )}
                >
                  {RECOMMENDATION_LABEL[r]}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Summary">
            <Textarea rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="What did you observe? Strengths, concerns, follow-ups." />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={onSubmit} disabled={!recommendation} loading={submit.isPending}>Submit feedback</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

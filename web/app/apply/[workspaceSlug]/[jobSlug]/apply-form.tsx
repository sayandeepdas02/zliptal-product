'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Upload, Video } from 'lucide-react';
import { CANDIDATE_SOURCES, type FormQuestion, type CandidateSource, type PublicUploadPresignDto } from '@/lib/shared';
import { api, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field } from '@/components/ui/field';
import { cn } from '@/lib/utils';

const OTHER_LINK_PLACEHOLDERS: Record<string, string> = {
  TWITTER: 'x.com/username',
  INSTAGRAM: 'instagram.com/username',
  GITHUB: 'github.com/username',
  YOUTUBE: 'youtube.com/watch?v=…',
  ANY: 'https://…',
};

/** Browsers sometimes report an empty type (notably .doc/.docx); fall back to the extension. */
function contentTypeOf(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split('.').pop()?.toLowerCase();
  const byExt: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    webm: 'video/webm',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
  };
  return (ext && byExt[ext]) || 'application/octet-stream';
}

export function ApplyForm({
  workspaceSlug,
  jobSlug,
  questions,
}: {
  workspaceSlug: string;
  jobSlug: string;
  questions: FormQuestion[];
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [questionFiles, setQuestionFiles] = useState<Record<string, File>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const defaults = questions.filter((q) => q.system && q.enabled);
  const custom = questions.filter((q) => !q.system && q.enabled);
  const set = (key: string, v: string) => setValues((s) => ({ ...s, [key]: v }));
  const setQuestionFile = (questionId: string, f: File | null) => {
    setQuestionFiles((s) => {
      const next = { ...s };
      if (f) next[questionId] = f;
      else delete next[questionId];
      return next;
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resumeField = defaults.find((q) => q.key === 'resume');
    if (resumeField?.required && !resumeFile) {
      setError('Please attach your resume');
      return;
    }
    const missingFile = custom.find(
      (q) => (q.type === 'FILE_UPLOAD' || q.type === 'VIDEO_RECORDING') && q.required && !questionFiles[q.id],
    );
    if (missingFile) {
      setError(`Please provide "${missingFile.label}"`);
      return;
    }

    const query = new URLSearchParams(window.location.search);
    const srcParam = query.get('source')?.toUpperCase();
    const source: CandidateSource =
      srcParam && (CANDIDATE_SOURCES as readonly string[]).includes(srcParam)
        ? (srcParam as CandidateSource)
        : 'DIRECT';
    // Re-validated server-side against the actual Referral doc — `source` alone is never trusted for reward eligibility.
    const refParam = query.get('ref');

    const textQuestions = custom.filter((q) => q.type !== 'FILE_UPLOAD' && q.type !== 'VIDEO_RECORDING');
    const answerList = textQuestions
      .filter((q) => answers[q.id] != null && answers[q.id] !== '')
      .map((q) => ({ questionId: q.id, value: answers[q.id] }));
    const fileQuestionIds = Object.keys(questionFiles);

    setSubmitting(true);
    try {
      // 1. Ask for presigned URLs and upload the files straight to storage (request bodies are capped at 4.5MB).
      const toUpload: { kind: 'resume' | 'questionFile'; file: File; questionId?: string }[] = [];
      if (resumeFile) toUpload.push({ kind: 'resume', file: resumeFile });
      for (const questionId of fileQuestionIds) toUpload.push({ kind: 'questionFile', file: questionFiles[questionId], questionId });

      const base = `/api/v1/public/jobs/${workspaceSlug}/${jobSlug}`;
      const presigned = await api.post<PublicUploadPresignDto>(
        `${base}/uploads/presign`,
        {
          files: toUpload.map((u) => ({
            kind: u.kind,
            fileName: u.file.name,
            contentType: contentTypeOf(u.file),
            size: u.file.size,
            questionId: u.questionId,
          })),
        },
        { public: true },
      );
      const uploaded = await Promise.all(
        presigned.uploads.map(async (target, i) => {
          const { file } = toUpload[i];
          const res = await fetch(target.url, { method: target.method, headers: target.headers, body: file });
          if (!res.ok) throw new Error('Uploading your file failed. Please try again.');
          return { key: target.key, fileName: file.name, mimeType: contentTypeOf(file), questionId: target.questionId };
        }),
      );

      // 2. Submit the application, referencing the uploaded files by key.
      const resume = uploaded.find((u, i) => toUpload[i].kind === 'resume');
      await api.post(
        `${base}/apply`,
        {
          name: values.fullName ?? '',
          email: values.email ?? '',
          ...(values.phone ? { phone: values.phone } : {}),
          ...(values.currentLocation ? { location: values.currentLocation } : {}),
          ...(values.currentSalary ? { currentSalary: values.currentSalary } : {}),
          ...(values.expectedSalary ? { expectedSalary: values.expectedSalary } : {}),
          ...(values.linkedinUrl ? { linkedinUrl: values.linkedinUrl } : {}),
          source,
          ...(refParam ? { referralCode: refParam } : {}),
          answers: answerList,
          resume: resume ? { key: resume.key, fileName: resume.fileName, mimeType: resume.mimeType } : undefined,
          questionFiles: uploaded
            .filter((u, i) => toUpload[i].kind === 'questionFile')
            .map((u) => ({ key: u.key, fileName: u.fileName, mimeType: u.mimeType, questionId: u.questionId })),
        },
        { public: true },
      );
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("You've already applied to this role.");
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-12 text-center">
        <CheckCircle2 className="size-10 text-success" />
        <h3 className="mt-4 text-card-title">Application submitted</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Thanks for applying. We&apos;ll be in touch if your profile is selected.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {defaults.map((q) => (
        <DefaultField key={q.id} q={q} value={values[q.key!] ?? ''} onChange={(v) => set(q.key!, v)} onFile={setResumeFile} fileName={resumeFile?.name} />
      ))}

      {custom.map((q) => (
        <CustomField
          key={q.id}
          q={q}
          value={answers[q.id]}
          onChange={(v) => setAnswers((s) => ({ ...s, [q.id]: v }))}
          file={questionFiles[q.id] ?? null}
          onFile={(f) => setQuestionFile(q.id, f)}
        />
      ))}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" className="w-full" loading={submitting} size="lg">
        Submit application
      </Button>
    </form>
  );
}

function DefaultField({
  q,
  value,
  onChange,
  onFile,
  fileName,
}: {
  q: FormQuestion;
  value: string;
  onChange: (v: string) => void;
  onFile: (f: File | null) => void;
  fileName?: string;
}) {
  if (q.key === 'resume') {
    return (
      <Field label={q.label} required={q.required}>
        <label className={cn('flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 py-2.5 text-sm text-muted-foreground hover:border-primary hover:text-foreground')}>
          <Upload className="size-4" />
          <span className="truncate">{fileName ?? 'Upload PDF, DOC, or DOCX'}</span>
          <input
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </Field>
    );
  }
  const type = q.type === 'NUMBER' ? 'number' : q.key === 'email' ? 'email' : q.key === 'linkedinUrl' ? 'url' : 'text';
  return (
    <Field label={q.label} required={q.required}>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} required={q.required} />
    </Field>
  );
}

function CustomField({
  q,
  value,
  onChange,
  file,
  onFile,
}: {
  q: FormQuestion;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
  file: File | null;
  onFile: (f: File | null) => void;
}) {
  const v = typeof value === 'string' ? value : '';

  if (q.type === 'LONG_TEXT') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <Textarea value={v} onChange={(e) => onChange(e.target.value)} rows={4} required={q.required} />
      </Field>
    );
  }
  if (q.type === 'YES_NO') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <div className="flex gap-4">
          {['Yes', 'No'].map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-sm">
              <input type="radio" name={q.id} checked={v === opt} onChange={() => onChange(opt)} />
              {opt}
            </label>
          ))}
        </div>
      </Field>
    );
  }
  if (q.type === 'MULTIPLE_CHOICE') {
    const variant = q.variant ?? 'LIST';
    if (variant === 'DROPDOWN') {
      return (
        <Field label={q.label} required={q.required} hint={q.description}>
          <select
            value={v}
            onChange={(e) => onChange(e.target.value)}
            required={q.required}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="" disabled>Select an option</option>
            {q.options.map((opt) => (
              <option key={opt.id} value={opt.label}>{opt.label}</option>
            ))}
          </select>
        </Field>
      );
    }
    if (variant === 'MULTI_SELECT') {
      const selected = Array.isArray(value) ? value : [];
      const toggle = (label: string) =>
        onChange(selected.includes(label) ? selected.filter((s) => s !== label) : [...selected, label]);
      return (
        <Field label={q.label} required={q.required} hint={q.description}>
          <div className="space-y-1.5">
            {q.options.map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={selected.includes(opt.label)} onChange={() => toggle(opt.label)} />
                {opt.label}
              </label>
            ))}
          </div>
        </Field>
      );
    }
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <div className="space-y-1.5">
          {q.options.map((opt) => (
            <label key={opt.id} className="flex items-center gap-2 text-sm">
              <input type="radio" name={q.id} checked={v === opt.label} onChange={() => onChange(opt.label)} />
              {opt.label}
            </label>
          ))}
        </div>
      </Field>
    );
  }
  if (q.type === 'PHONE') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <Input type="tel" value={v} onChange={(e) => onChange(e.target.value)} required={q.required} placeholder="+1 (555) 000-0000" />
      </Field>
    );
  }
  if (q.type === 'LINKEDIN') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <Input type="url" value={v} onChange={(e) => onChange(e.target.value)} required={q.required} placeholder="linkedin.com/in/username" />
      </Field>
    );
  }
  if (q.type === 'OTHER_LINK') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <Input
          type="url"
          value={v}
          onChange={(e) => onChange(e.target.value)}
          required={q.required}
          placeholder={OTHER_LINK_PLACEHOLDERS[q.linkPlatform ?? 'ANY']}
        />
      </Field>
    );
  }
  if (q.type === 'DATE') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <Input type="date" value={v} onChange={(e) => onChange(e.target.value)} required={q.required} />
      </Field>
    );
  }
  if (q.type === 'FILE_UPLOAD') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-input px-3 py-2.5 text-sm text-muted-foreground hover:border-primary hover:text-foreground">
          <Upload className="size-4" />
          <span className="truncate">{file?.name ?? 'Upload a file'}</span>
          <input type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
        </label>
      </Field>
    );
  }
  if (q.type === 'VIDEO_RECORDING') {
    return (
      <Field label={q.label} required={q.required} hint={q.description}>
        <VideoRecorderField file={file} onFile={onFile} />
      </Field>
    );
  }
  const type = q.type === 'NUMBER' ? 'number' : 'text';
  return (
    <Field label={q.label} required={q.required} hint={q.description}>
      <Input type={type} value={v} onChange={(e) => onChange(e.target.value)} required={q.required} />
    </Field>
  );
}

function VideoRecorderField({ file, onFile }: { file: File | null; onFile: (f: File | null) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play();
      }
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
        onFile(new File([blob], `video-answer-${Date.now()}.${ext}`, { type: blob.type }));
        setPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError("Couldn't access your camera. You can upload a video file instead.");
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const reset = () => {
    onFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
  };

  if (file) {
    return (
      <div className="space-y-2">
        {previewUrl ? (
          <video src={previewUrl} controls className="max-h-64 w-full rounded-md border border-border" />
        ) : (
          <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5 text-sm">
            <span className="truncate">{file.name}</span>
          </div>
        )}
        <Button type="button" variant="ghost" size="sm" onClick={reset}>Remove and try again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {recording ? (
        <div className="space-y-2">
          <video ref={videoRef} className="max-h-64 w-full rounded-md border border-border bg-black" />
          <Button type="button" variant="secondary" size="sm" onClick={stopRecording}>Stop recording</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={startRecording}>
            <Video className="size-4" /> Record a video
          </Button>
          <label className="cursor-pointer text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">
            or upload a video file
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
              }}
            />
          </label>
        </div>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../../lib/shared';

const interviewSchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    candidateId: { type: Schema.Types.ObjectId, ref: 'Candidate', required: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: INTERVIEW_TYPES, default: 'OTHER' },
    status: { type: String, enum: INTERVIEW_STATUSES, default: 'SCHEDULED' },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 45 },
    location: { type: String, default: '' },
    notes: { type: String, default: '' },
    interviewerIds: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
    scorecardId: { type: Schema.Types.ObjectId, ref: 'ScorecardTemplate', default: null },
    /** Snapshot taken at scheduling time so editing/deleting the template never breaks submitted feedback. */
    scorecardName: { type: String, default: null },
    scorecardAttributes: {
      type: [new Schema({ id: String, name: String, description: { type: String, default: '' } }, { _id: false })],
      default: [],
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'interviews' },
);
interviewSchema.index({ workspaceId: 1, applicationId: 1, scheduledAt: 1 });
interviewSchema.index({ workspaceId: 1, interviewerIds: 1, status: 1, scheduledAt: 1 });

export type InterviewDoc = InferSchemaType<typeof interviewSchema>;
export const InterviewModel =
  (models.Interview as Model<InterviewDoc>) || model<InterviewDoc>('Interview', interviewSchema);

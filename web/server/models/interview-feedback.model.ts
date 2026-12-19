import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { RECOMMENDATIONS } from '../../lib/shared';

const feedbackSchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    interviewId: { type: Schema.Types.ObjectId, ref: 'Interview', required: true },
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    interviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    ratings: {
      type: [new Schema({ attributeId: String, rating: Number, note: { type: String, default: '' } }, { _id: false })],
      default: [],
    },
    recommendation: { type: String, enum: RECOMMENDATIONS, required: true },
    summary: { type: String, default: '' },
    submittedAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true, collection: 'interview_feedback' },
);
// One scorecard per interviewer per interview; re-submitting edits it.
feedbackSchema.index({ interviewId: 1, interviewerId: 1 }, { unique: true });
feedbackSchema.index({ workspaceId: 1, applicationId: 1 });

export type InterviewFeedbackDoc = InferSchemaType<typeof feedbackSchema>;
export const InterviewFeedbackModel =
  (models.InterviewFeedback as Model<InterviewFeedbackDoc>) ||
  model<InterviewFeedbackDoc>('InterviewFeedback', feedbackSchema);

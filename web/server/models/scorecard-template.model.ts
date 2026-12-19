import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';

const scorecardSchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    attributes: {
      type: [
        new Schema(
          { id: { type: String, required: true }, name: { type: String, required: true }, description: { type: String, default: '' } },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true, collection: 'scorecard_templates' },
);
scorecardSchema.index({ workspaceId: 1, name: 1 });

export type ScorecardTemplateDoc = InferSchemaType<typeof scorecardSchema>;
export const ScorecardTemplateModel =
  (models.ScorecardTemplate as Model<ScorecardTemplateDoc>) ||
  model<ScorecardTemplateDoc>('ScorecardTemplate', scorecardSchema);

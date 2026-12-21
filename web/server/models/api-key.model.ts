import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { API_SCOPES, API_KEY_SURFACES } from '../../lib/shared';

/**
 * An API credential. Only the SHA-256 of the token is stored; the token itself is shown once.
 * A key is pinned to one workspace and acts as `userId` (so removing that user from the
 * workspace ends the key's access).
 */
const apiKeySchema = new Schema(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    /** Leading characters of the token (not secret), shown in lists so a key can be recognised. */
    prefix: { type: String, required: true },
    hash: { type: String, required: true },
    scopes: { type: [{ type: String, enum: API_SCOPES }], required: true },
    surface: { type: String, enum: API_KEY_SURFACES, default: 'api' },
    expiresAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    lastUsedAt: { type: Date, default: null },
    /** Most credits this key may spend per UTC day; null means only the account balance limits it. */
    dailyCreditLimit: { type: Number, default: null, min: 1 },
    /** Credits spent by this key on `spend.day` (YYYY-MM-DD, UTC). Resets when the day changes. */
    spend: {
      type: new Schema({ day: { type: String, default: null }, credits: { type: Number, default: 0 } }, { _id: false }),
      default: () => ({ day: null, credits: 0 }),
    },
  },
  { timestamps: true, collection: 'api_keys' },
);

apiKeySchema.index({ hash: 1 }, { unique: true });
apiKeySchema.index({ workspaceId: 1, createdAt: -1 });

export type ApiKeyDoc = InferSchemaType<typeof apiKeySchema>;
export const ApiKeyModel = (models.ApiKey as Model<ApiKeyDoc>) || model<ApiKeyDoc>('ApiKey', apiKeySchema);

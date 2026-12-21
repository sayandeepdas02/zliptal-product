import { Schema, type InferSchemaType, type Model } from 'mongoose';
import { model, models } from '../db/model';
import { API_SCOPES } from '../../lib/shared';

/**
 * A pending "log in from a device" request (RFC 8628 style). The CLI holds the secret
 * `deviceCode` (stored hashed); the human confirms the short `userCode` in the browser.
 * The API key is minted only when the CLI collects it, so the token is never stored.
 */
const deviceAuthorizationSchema = new Schema(
  {
    deviceCodeHash: { type: String, required: true },
    /** Normalised user code (uppercase, no dash). */
    userCode: { type: String, required: true },
    clientName: { type: String, required: true },
    surface: { type: String, enum: ['cli', 'mcp'], default: 'cli' },
    requestedScopes: { type: [{ type: String, enum: API_SCOPES }], default: [] },
    status: { type: String, enum: ['pending', 'approved', 'denied', 'consumed'], default: 'pending' },
    /** Set on approval. */
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', default: null },
    grantedScopes: { type: [{ type: String, enum: API_SCOPES }], default: [] },
    dailyCreditLimit: { type: Number, default: null },
    /** Seconds the client must wait between polls; raised when it polls too fast. */
    interval: { type: Number, default: 5 },
    lastPolledAt: { type: Date, default: null },
    /** The code stops working at this time. */
    expiresAt: { type: Date, required: true },
    ip: { type: String, default: null },
  },
  { timestamps: true, collection: 'device_authorizations' },
);

deviceAuthorizationSchema.index({ deviceCodeHash: 1 }, { unique: true });
deviceAuthorizationSchema.index({ userCode: 1, status: 1 });
// Remove rows a day after they expire (the code itself stops working at expiresAt).
deviceAuthorizationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86_400 });

export type DeviceAuthorizationDoc = InferSchemaType<typeof deviceAuthorizationSchema>;
export const DeviceAuthorizationModel =
  (models.DeviceAuthorization as Model<DeviceAuthorizationDoc>) ||
  model<DeviceAuthorizationDoc>('DeviceAuthorization', deviceAuthorizationSchema);

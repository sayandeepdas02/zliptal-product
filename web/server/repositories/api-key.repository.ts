import { ApiKeyModel, type ApiKeyDoc } from '../models/api-key.model';
import { DeviceAuthorizationModel, type DeviceAuthorizationDoc } from '../models/device-authorization.model';

const today = () => new Date().toISOString().slice(0, 10);

export const apiKeyRepository = {
  create: (data: Partial<ApiKeyDoc>) => ApiKeyModel.create(data),

  findByHash: (hash: string) => ApiKeyModel.findOne({ hash }),

  findInWorkspace: (workspaceId: string, id: string) => ApiKeyModel.findOne({ _id: id, workspaceId }),

  listByWorkspace: (workspaceId: string, userId?: string) =>
    ApiKeyModel.find(userId ? { workspaceId, userId } : { workspaceId }).sort({ createdAt: -1 }).limit(200),

  /** Revokes once; returns the key only if this call did it. */
  revoke: (id: string) => ApiKeyModel.findOneAndUpdate({ _id: id, revokedAt: null }, { revokedAt: new Date() }, { new: true }),

  /** Records use, at most once a minute per key so reads do not write on every request. */
  touch: (id: string) =>
    ApiKeyModel.updateOne(
      { _id: id, $or: [{ lastUsedAt: null }, { lastUsedAt: { $lt: new Date(Date.now() - 60_000) } }] },
      { lastUsedAt: new Date() },
    ),

  /** Adds to today's spend, starting a fresh day counter when the date has changed. */
  async addSpend(id: string, credits: number): Promise<void> {
    if (credits <= 0) return;
    const day = today();
    const same = await ApiKeyModel.updateOne({ _id: id, 'spend.day': day }, { $inc: { 'spend.credits': credits } });
    if (same.matchedCount > 0) return;
    const rolled = await ApiKeyModel.updateOne({ _id: id, 'spend.day': { $ne: day } }, { $set: { spend: { day, credits } } });
    if (rolled.matchedCount > 0) return;
    // Another request rolled the day over between the two updates.
    await ApiKeyModel.updateOne({ _id: id, 'spend.day': day }, { $inc: { 'spend.credits': credits } });
  },

  spentToday: (key: Pick<ApiKeyDoc, 'spend'>): number => (key.spend?.day === today() ? key.spend.credits ?? 0 : 0),
};

export const deviceAuthRepository = {
  create: (data: Partial<DeviceAuthorizationDoc>) => DeviceAuthorizationModel.create(data),

  findByDeviceHash: (deviceCodeHash: string) => DeviceAuthorizationModel.findOne({ deviceCodeHash }),

  /** The live pending request for a user code, if any. */
  findPendingByUserCode: (userCode: string) =>
    DeviceAuthorizationModel.findOne({ userCode, status: 'pending', expiresAt: { $gt: new Date() } }),

  /** Moves pending → approved once. Returns null if someone else got there first or it expired. */
  approve: (id: string, patch: Partial<DeviceAuthorizationDoc>) =>
    DeviceAuthorizationModel.findOneAndUpdate(
      { _id: id, status: 'pending', expiresAt: { $gt: new Date() } },
      { ...patch, status: 'approved' },
      { new: true },
    ),

  deny: (id: string) =>
    DeviceAuthorizationModel.findOneAndUpdate({ _id: id, status: 'pending' }, { status: 'denied' }, { new: true }),

  /** Moves approved → consumed once, so a key is minted for exactly one poll. */
  consume: (id: string) =>
    DeviceAuthorizationModel.findOneAndUpdate({ _id: id, status: 'approved' }, { status: 'consumed' }, { new: true }),

  recordPoll: (id: string, interval: number) =>
    DeviceAuthorizationModel.updateOne({ _id: id }, { lastPolledAt: new Date(), interval }),
};

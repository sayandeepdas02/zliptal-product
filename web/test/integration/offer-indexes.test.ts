import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Types } from 'mongoose';
import { connectDatabase, disconnectDatabase, mongoose } from '../../server/db/connect';
import { OfferModel } from '../../server/models/offer.model';

beforeAll(async () => {
  await connectDatabase('mongodb://127.0.0.1:27017/zliptal_test_offer_indexes');
  await mongoose.connection.dropDatabase();
});
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe('offer indexes', () => {
  it('syncs without a name conflict and enforces one open offer per application', async () => {
    await expect(OfferModel.syncIndexes()).resolves.toBeDefined();
    const names = (await OfferModel.collection.indexes()).map((i) => i.name);
    expect(names).toContain('applicationId_1');
    expect(names).toContain('applicationId_open_offer_unique');

    const base = { workspaceId: new Types.ObjectId(), applicationId: new Types.ObjectId(), candidateId: new Types.ObjectId(), jobId: new Types.ObjectId() };
    const doc = (status: string) => ({ ...base, status, baseSalary: 1, currency: 'USD', title: 'x' });
    await OfferModel.collection.insertOne(doc('DRAFT') as any);
    await expect(OfferModel.collection.insertOne(doc('SENT') as any)).rejects.toThrow(/duplicate key/);
    await OfferModel.collection.insertOne(doc('DECLINED') as any); // closed offers don't count
  });
});

import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
// Importing ONLY the connection module must register every model. In Next.js a route bundle contains just
// the code it imports, so populate() of a model nobody imported failed with MissingSchemaError (found by
// the end-to-end smoke test; Express used to import every model at startup).
import '../../server/db/connect';

describe('model registration', () => {
  it('registers all models when the connection module is imported', () => {
    for (const name of ['Label', 'Candidate', 'Application', 'Job', 'Workspace', 'User', 'SourcedContact', 'JobQueue', 'RateLimit']) {
      expect(mongoose.models[name], name).toBeDefined();
    }
  });
});

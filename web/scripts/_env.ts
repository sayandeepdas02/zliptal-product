// Loads .env files for scripts run with tsx (Next.js loads them itself for the app).
import path from 'node:path';
import dotenv from 'dotenv';

for (const p of [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '..', '.env')]) {
  dotenv.config({ path: p, override: false });
}

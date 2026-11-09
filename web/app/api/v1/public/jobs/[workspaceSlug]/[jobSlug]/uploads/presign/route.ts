import { limit, route } from '@/server/api';
import { publicController } from '@/server/controllers/public.controller';
import { publicUploadPresignSchema } from '@/lib/shared';

export const POST = route({ guards: [limit('publicApply'), limit('upload')], body: publicUploadPresignSchema }, publicController.presignUploads);

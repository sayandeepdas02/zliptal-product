import type { HandlerContext } from '../api';
import { created } from '../api';
import { applicationService } from '../services/application.service';
import { workspaceService } from '../services/workspace.service';
import type { PublicApplicationInput, PublicUploadPresignInput } from '../../lib/shared';

export const publicController = {
  getInvite: async (c: HandlerContext) => workspaceService.getInviteByToken(c.params.token),

  getJob: async (c: HandlerContext) => applicationService.getPublicJob(c.params.workspaceSlug, c.params.jobSlug),

  /** Step 1 of applying: presigned URLs so the browser can upload files straight to storage. */
  presignUploads: async (c: HandlerContext<PublicUploadPresignInput>) =>
    applicationService.createPublicUploadUrls(c.params.workspaceSlug, c.params.jobSlug, c.body, c.origin),

  /** Step 2: the application itself (JSON), referencing the uploaded files by storage key. */
  apply: async (c: HandlerContext<PublicApplicationInput>) => {
    const result = await applicationService.submitPublicApplication(c.params.workspaceSlug, c.params.jobSlug, c.body);
    return created({ applicationId: result.applicationId, message: 'Application submitted' });
  },
};

import { screeningService } from '../../../../web/server/services/screening.service';
import type { JobHandler } from './index';

export const parseResumeHandler: JobHandler = async (payload) => {
  await screeningService.parseResume(payload);
};

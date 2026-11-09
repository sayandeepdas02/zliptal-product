import type { OrganizerAvailabilityQuery } from '../../lib/shared';
import type { HandlerContext } from '../api';
import { redirect } from '../api';
import { calendarConnectionService } from '../services/calendar-connection.service';
import { config } from '../config/env';
import { logger } from '../utils/logger';

export const calendarIntegrationController = {
  connect: async (c: HandlerContext) => {
    const url = calendarConnectionService.getAuthUrl(c.auth.workspaceId!, c.auth.user.id);
    return ({ url });
  },

  /** Public — Google (or the mock provider) redirects the browser here directly, no auth header available. */
  callback: async (c: HandlerContext) => {
    const code = typeof c.query.code === 'string' ? c.query.code : '';
    const state = typeof c.query.state === 'string' ? c.query.state : '';
    if (!code || !state) {
      return redirect(`${config.publicAppUrl}/app/settings/integrations?calendar=error`);
    }
    try {
      const { redirectUrl } = await calendarConnectionService.handleCallback(code, state);
      return redirect(redirectUrl);
    } catch (err) {
      logger.error({ err }, 'google calendar callback failed');
      return redirect(`${config.publicAppUrl}/app/settings/integrations?calendar=error`);
    }
  },

  status: async (c: HandlerContext) => {
    return (await calendarConnectionService.getStatus(c.auth.workspaceId!, c.auth.user.id));
  },

  disconnect: async (c: HandlerContext) => {
    await calendarConnectionService.disconnect(c.auth.workspaceId!, c.auth.user.id);
    return ({ disconnected: true });
  },

  availability: async (c: HandlerContext) => {
    const { timeMin, timeMax } = c.query as unknown as OrganizerAvailabilityQuery;
    const result = await calendarConnectionService.getAvailability(
      c.auth.workspaceId!,
      c.auth.user.id,
      new Date(timeMin),
      new Date(timeMax),
    );
    return (result);
  },
};

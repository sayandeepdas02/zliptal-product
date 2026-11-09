import type { HandlerContext } from '../api';
import { created, noContent } from '../api';
import { badRequest } from '../utils/errors';
import { workspaceService } from '../services/workspace.service';
import type {
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  InviteMemberInput,
  UpdateMemberRoleInput,
  OnboardingInput,
} from '../../lib/shared';

export const workspaceInviteController = {
  list: async (c: HandlerContext) => {
    return (await workspaceService.listInvites(c.auth.workspaceId!));
  },

  create: async (c: HandlerContext) => {
    const invite = await workspaceService.createInvite(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.body as InviteMemberInput,
    );
    return created(invite);
  },

  resend: async (c: HandlerContext) => {
    const invite = await workspaceService.resendInvite(
      c.auth.workspaceId!,
      c.params.inviteId,
      c.auth.user.id,
    );
    return (invite);
  },

  revoke: async (c: HandlerContext) => {
    await workspaceService.revokeInvite(c.auth.workspaceId!, c.params.inviteId, c.auth.user.id);
    return noContent();
  },

  accept: async (c: HandlerContext) => {
    const result = await workspaceService.acceptInvite(c.params.token, c.auth.user.id);
    return (result);
  },
};

export const workspaceController = {
  create: async (c: HandlerContext) => {
    const ws = await workspaceService.create(c.auth.user.id, c.body as CreateWorkspaceInput);
    return created(ws);
  },

  list: async (c: HandlerContext) => {
    const list = await workspaceService.listForUser(c.auth.user.id);
    return (list);
  },

  onboard: async (c: HandlerContext) => {
    const ws = await workspaceService.onboard(c.auth.user.id, c.body as OnboardingInput);
    return created(ws);
  },

  get: async (c: HandlerContext) => {
    const ws = await workspaceService.getById(c.auth.workspaceId!, c.auth.role!, c.auth.user.id);
    return (ws);
  },

  update: async (c: HandlerContext) => {
    const ws = await workspaceService.update(
      c.auth.workspaceId!,
      c.auth.user.id,
      c.auth.role!,
      c.body as UpdateWorkspaceInput,
    );
    return (ws);
  },

  uploadLogo: async (c: HandlerContext) => {
    const file = c.files.logo?.[0];
    if (!file) throw badRequest('No image uploaded');
    const ws = await workspaceService.uploadLogo(c.auth.workspaceId!, c.auth.role!, {
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
    }, c.auth.user.id);
    return (ws);
  },

  listMembers: async (c: HandlerContext) => {
    const members = await workspaceService.listMembers(c.auth.workspaceId!);
    return (members);
  },

  updateMemberRole: async (c: HandlerContext) => {
    const member = await workspaceService.updateMemberRole(
      c.auth.workspaceId!,
      c.params.memberId,
      c.auth.user.id,
      (c.body as UpdateMemberRoleInput).role,
    );
    return (member);
  },

  removeMember: async (c: HandlerContext) => {
    await workspaceService.removeMember(c.auth.workspaceId!, c.params.memberId, c.auth.user.id);
    return noContent();
  },
};

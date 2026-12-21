import { route } from '@/server/api';
import { mcpController } from '@/server/controllers/mcp.controller';

// Hosted MCP server (streamable HTTP, stateless). Browser sessions are refused in the handler.
// The key needs `read` to connect; every tool then calls the route it names, which enforces its own scope, plan and spend rules.
export const POST = route({ auth: 'workspace', apiKey: 'read', raw: true }, mcpController.handle);
export const GET = route({}, mcpController.notSupported);
export const DELETE = route({}, mcpController.notSupported);

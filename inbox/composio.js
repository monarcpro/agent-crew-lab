// Real Gmail through Composio. Used when COMPOSIO_API_KEY is in .env.
// Composio handles Google sign-in; your agent gets Gmail tools over MCP.
import {Composio} from '@composio/core';
import {MCPToolset} from '@google/adk';

// Least power: read, draft and send drafts. No delete, no forward, no filters.
export const GMAIL_TOOLS = ['GMAIL_FETCH_EMAILS', 'GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID',
  'GMAIL_CREATE_EMAIL_DRAFT', 'GMAIL_LIST_DRAFTS', 'GMAIL_SEND_DRAFT'];

export async function gmailSession() {
  const composio = new Composio({apiKey: process.env.COMPOSIO_API_KEY});
  return composio.create(process.env.COMPOSIO_USER_ID ?? 'devfest-lab', {
    toolkits: ['gmail'],
    tools: {gmail: GMAIL_TOOLS},
    sessionPreset: 'direct_tools', // the Gmail tools themselves, no search meta-tools
    workbench: {enable: false},    // no remote code sandbox
    mcp: true,
  });
}

export async function gmailViaComposio() {
  const session = await gmailSession();
  return new MCPToolset({
    connectionParams: {type: 'StreamableHTTPConnectionParams', url: session.mcp.url,
      transportOptions: {requestInit: {headers: session.mcp.headers ?? {}}}},
    toolFilter: GMAIL_TOOLS,
  });
}

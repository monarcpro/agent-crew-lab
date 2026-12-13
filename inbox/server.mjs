// A practice inbox as an MCP server. ADK starts it for you (see agent.js).
// MCP servers talk over stdin/stdout, so never console.log here.
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import * as box from './mailbox.js';

const server = new McpServer({name: 'practice-inbox', version: '1.0.0'});
const reply = (value) => ({content: [{type: 'text', text: JSON.stringify(value, null, 2)}]});

server.registerTool('list_emails', {
  description: 'Lists recent emails, newest first, with a short preview.',
  inputSchema: {limit: z.number().int().min(1).max(20).optional()},
}, async ({limit}) => reply(await box.listEmails(limit)));

server.registerTool('read_email', {
  description: 'Reads one email in full.',
  inputSchema: {id: z.string()},
}, async ({id}) => reply(await box.readEmail(id)));

server.registerTool('create_draft', {
  description: 'Creates a draft reply to an email. Does not send it.',
  inputSchema: {reply_to: z.string().describe('Id of the email being answered.'),
    body: z.string().describe('The reply text.')},
}, async ({reply_to, body}) => reply(await box.createDraft(reply_to, body)));

server.registerTool('list_drafts', {
  description: 'Lists drafts that have not been sent yet.',
  inputSchema: {},
}, async () => reply(await box.listDrafts()));

server.registerTool('send_draft', {
  description: 'Sends a draft. This cannot be undone.',
  inputSchema: {draft_id: z.string()},
}, async ({draft_id}) => reply(await box.sendDraft(draft_id)));

await server.connect(new StdioServerTransport());

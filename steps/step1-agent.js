// Crew lab · Step 1: a lead agent and a tool you write yourself.
// Copy it over agent.js:  cp steps/step1-agent.js agent.js
import 'dotenv/config';
import {LlmAgent, FunctionTool} from '@google/adk';
import {z} from 'zod';
import {mkdir, appendFile} from 'node:fs/promises';
import {join, basename} from 'node:path';

// A Gemini API key or Vertex AI: .env decides (see .env.example).
const VERTEX = /^(true|1)$/i.test(process.env.GOOGLE_GENAI_USE_ENTERPRISE ??
  process.env.GOOGLE_GENAI_USE_VERTEXAI ?? '');
const MODEL = process.env.GEMINI_MODEL ||
  (VERTEX ? 'gemini-3.5-flash' : 'gemini-flash-latest');
const WORKSPACE = join(process.cwd(), 'workspace');

// Your first tool. The model sees its name, description and parameters.
// It never sees the code, and it can only do what the code allows.
const saveNote = new FunctionTool({
  name: 'save_note',
  description: 'Adds a note to a markdown file in the workspace folder.',
  parameters: z.object({
    file: z.string().describe('File name, for example "devfest.md".'),
    text: z.string().describe('The note, in markdown.'),
  }),
  execute: async ({file, text}) => {
    const name = basename(file); // "../../secret" becomes "secret": workspace only
    if (!name.endsWith('.md')) return {error: 'Only .md files.'};
    await mkdir(WORKSPACE, {recursive: true});
    await appendFile(join(WORKSPACE, name), text.trim() + '\n\n');
    return {saved: `workspace/${name}`};
  },
});

export const rootAgent = new LlmAgent({
  name: 'lead',
  model: MODEL,
  description: 'Leads the crew.',
  instruction: 'You lead a small crew. When asked to note something, ' +
    'save it with save_note, then say which file you saved.',
  tools: [saveNote],
});

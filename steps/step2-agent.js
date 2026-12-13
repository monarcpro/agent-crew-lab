// Crew lab · Step 2: a researcher the lead uses like a tool.
// Copy it over agent.js:  cp steps/step2-agent.js agent.js
import 'dotenv/config';
import {LlmAgent, FunctionTool, AgentTool, GOOGLE_SEARCH} from '@google/adk';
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

// Step 2 · a crew member with one built-in tool: Google Search.
// One job per crew member: this one only searches.
// A free Gemini API key has no Google Search. With SEARCH=wikipedia in .env,
// the researcher gets this tool instead: one you write, like save_note.
const searchWikipedia = new FunctionTool({
  name: 'search_wikipedia',
  description: 'Searches English Wikipedia. Returns the top pages, each with a short summary.',
  parameters: z.object({query: z.string().describe('What to look up, in a few words.')}),
  execute: async ({query}) => {
    const r = await fetch('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
      action: 'query', format: 'json', generator: 'search', gsrsearch: query,
      gsrlimit: '5', prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '3'}),
      {headers: {'user-agent': 'agent-crew-lab (a workshop lab)'}});
    if (!r.ok) return {error: `Wikipedia answered ${r.status}.`};
    const pages = Object.values((await r.json()).query?.pages ?? {});
    return {results: pages.sort((a, b) => a.index - b.index)
      .map(p => ({page: p.title, summary: p.extract}))};
  },
});

const researcher = new LlmAgent({
  name: 'researcher',
  model: MODEL,
  description: 'Searches the web and returns facts with their sources.',
  instruction: 'Search for the topic. Return 5 short facts. ' +
    'After each fact, put the source site name in brackets.',
  tools: [process.env.SEARCH === 'wikipedia' ? searchWikipedia : GOOGLE_SEARCH],
});

export const rootAgent = new LlmAgent({
  name: 'lead',
  model: MODEL,
  description: 'Leads the crew.',
  instruction: 'You lead a small crew. For anything you need to look up, ' +
    'ask researcher. When asked to note something, save it with ' +
    'save_note, then say which file you saved.',
  // AgentTool: the lead calls researcher like a function and gets the
  // answer back. The lead stays in charge of the conversation.
  tools: [new AgentTool({agent: researcher}), saveNote],
});

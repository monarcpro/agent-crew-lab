// Crew lab · Start: a lead agent with no crew and no tools yet.
// Step 1 gives it a tool. Each finished step is in steps/.
import 'dotenv/config';
import {LlmAgent} from '@google/adk';

// A Gemini API key or Vertex AI: .env decides (see .env.example).
const VERTEX = /^(true|1)$/i.test(process.env.GOOGLE_GENAI_USE_ENTERPRISE ??
  process.env.GOOGLE_GENAI_USE_VERTEXAI ?? '');
const MODEL = process.env.GEMINI_MODEL ||
  (VERTEX ? 'gemini-3.5-flash' : 'gemini-flash-latest');

export const rootAgent = new LlmAgent({
  name: 'lead',
  model: MODEL,
  description: 'Leads the crew.',
  instruction: 'You lead a small crew. For now there is no crew: ' +
    'answer in a few short lines, and say so if you would need a tool.',
});

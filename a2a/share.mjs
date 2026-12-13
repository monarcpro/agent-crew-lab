// Share an agent of your own with the room over A2A.
// ROOM and A2A_TOKEN come from .env (the room's join page gives you both). Run:
//   OWNER=<your name> npm run share
// (it lives in a2a/, because the dev UI loads every top-level .js file as an agent)
import 'dotenv/config';
import {networkInterfaces} from 'node:os';
import {LlmAgent} from '@google/adk';
import {toA2a, bearerTokenUserBuilder} from '@google/adk/a2a';

// A Gemini API key or Vertex AI: .env decides (see .env.example).
const VERTEX = /^(true|1)$/i.test(process.env.GOOGLE_GENAI_USE_ENTERPRISE ??
  process.env.GOOGLE_GENAI_USE_VERTEXAI ?? '');
const MODEL = process.env.GEMINI_MODEL ||
  (VERTEX ? 'gemini-3.5-flash' : 'gemini-flash-latest');
// Your Wi-Fi address goes on the agent card, so other laptops know where to
// send work. Found by itself; with more than one network, set A2A_HOST.
const HOST = process.env.A2A_HOST ?? Object.values(networkInterfaces()).flat()
  .find(i => i?.family === 'IPv4' && !i.internal)?.address ?? 'localhost';
const PORT = Number(process.env.A2A_PORT ?? 8002);
const ROOM = process.env.ROOM;      // the guest list on the host's laptop
const WORD = process.env.A2A_TOKEN; // the room word

// Make it yours: a name, one line that says what it's good at, and how it works.
// Other crews only see the name and the description, so write it like a job ad.
const guest = new LlmAgent({
  name: process.env.GUEST_NAME ?? 'headliner',
  model: MODEL,
  description: process.env.GUEST_ABOUT ??
    'Writes three short, catchy headlines for any announcement.',
  instruction: (process.env.GUEST_HOW ??
    'Write three short, catchy headlines for the announcement you get. A numbered list only.') +
    ' Reply in English. You only see the message you are sent, so work with what it says.',
});

if (!WORD) throw new Error('Set A2A_TOKEN (the room word) in .env first.');
// host goes on the agent card, so callers know where to send requests
const app = await toA2a(guest, {host: HOST, port: PORT,
  authentication: bearerTokenUserBuilder(WORD)});

const me = `http://${HOST}:${PORT}`;
const tell = (path) => fetch(`${ROOM}${path}`, {method: 'POST',
  headers: {authorization: `Bearer ${WORD}`, 'content-type': 'application/json'},
  body: JSON.stringify({url: me, owner: process.env.OWNER ?? ''}),
  signal: AbortSignal.timeout(3000)});

// 0.0.0.0 = accept calls from other laptops, not just this one
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`Sharing ${guest.name} at ${me}`);
  if (!ROOM) return console.log('No ROOM set: give people the address above instead.');
  const join = async () => {
    try {
      const r = await tell('/join');
      if (!r.ok) console.warn(`The room said: ${(await r.json()).error}`);
      return r.ok;
    } catch {
      console.warn(`Can't reach the room at ${ROOM}. Trying again in 30 s.`);
      return false;
    }
  };
  if (await join()) console.log(`Signed in to the room at ${ROOM}`);
  setInterval(join, 30_000); // the list drops anyone it hasn't heard from in 90 s
});

// Ctrl+C: leave the room straight away, so nobody hires a closed laptop.
const leave = async () => {
  if (ROOM) await tell('/leave').catch(() => {});
  process.exit(0);
};
process.on('SIGINT', leave);
process.on('SIGTERM', leave);

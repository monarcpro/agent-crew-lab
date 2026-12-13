// The crew board: your own UI for the crew.
// The dev UI (adk web) runs the agents; this page talks to the same server,
// so every job also shows up in the dev console.
// Run it next to the dev UI (npm run web, port 8000):
//   npm run board        then open http://localhost:8001
import 'dotenv/config';
import {createServer} from 'node:http';
import {networkInterfaces} from 'node:os';
import QRCode from 'qrcode';
import {readFile, readdir, stat} from 'node:fs/promises';
import {join, basename, extname, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const PORT = Number(process.env.BOARD_PORT ?? 8001);
const ADK = process.env.ADK_URL ?? 'http://localhost:8000'; // where adk web runs
const HERE = dirname(fileURLToPath(import.meta.url));
const WORKSPACE = join(process.cwd(), 'workspace');
const TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml'};

const json = (res, status, value) => {
  res.writeHead(status, {'content-type': 'application/json'});
  res.end(JSON.stringify(value));
};

// /adk/... is passed straight to the ADK server, streams included.
async function proxy(req, res, path) {
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise(done => {
    const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => done(Buffer.concat(chunks)));
  });
  const abort = new AbortController();
  res.on('close', () => abort.abort()); // page closed: stop the run upstream too
  try {
    const up = await fetch(ADK + path, {method: req.method, body, signal: abort.signal,
      headers: {'content-type': req.headers['content-type'] ?? 'application/json'}});
    res.writeHead(up.status, {'content-type': up.headers.get('content-type') ?? 'application/json',
      'cache-control': 'no-cache'});
    for await (const chunk of up.body ?? []) res.write(chunk);
    res.end();
  } catch (e) {
    if (!res.headersSent) json(res, 502, {error: `Can't reach the dev UI at ${ADK}. Is it running?`});
    else res.end();
  }
}

// What the crew wrote: notes (.md) and the practice inbox's counts.
async function workspace(res) {
  const notes = [];
  let inbox = null;
  try {
    for (const name of await readdir(WORKSPACE)) {
      if (name.endsWith('.md')) {
        const s = await stat(join(WORKSPACE, name));
        notes.push({name, size: s.size, changed: s.mtimeMs});
      }
      if (name === 'mailbox.json') {
        const box = JSON.parse(await readFile(join(WORKSPACE, name), 'utf8'));
        inbox = {emails: box.emails.length, unread: box.emails.filter(e => e.unread).length,
          drafts: box.drafts.length, sent: box.sent.length};
      }
    }
  } catch { /* no workspace yet */ }
  notes.sort((a, b) => b.changed - a.changed);
  json(res, 200, {notes, inbox});
}

async function crewInfo(res) {
  json(res, 200, {adk: ADK, app: 'agent', user: 'user',
    realGmail: Boolean(process.env.COMPOSIO_API_KEY), search: process.env.SEARCH ?? 'google'});
}

// The room's address as other laptops reach it. If .env says localhost (the
// room runs on this laptop), use this laptop's Wi-Fi address instead.
function shareable(address) {
  const room = new URL(address);
  if (['localhost', '127.0.0.1', '[::1]'].includes(room.hostname)) {
    room.hostname = Object.values(networkInterfaces()).flat()
      .find(i => i?.family === 'IPv4' && !i.internal)?.address ?? room.hostname;
  }
  return room.origin;
}

// Who is in the room (step 4): the guest list's answer, read here so the
// room word stays on this laptop instead of in the page.
async function roomInfo(res) {
  const address = process.env.ROOM;
  if (!address) return json(res, 200, {set: false});
  try {
    const r = await fetch(`${address}/guests`, {signal: AbortSignal.timeout(2000),
      headers: {authorization: `Bearer ${process.env.A2A_TOKEN}`}});
    if (!r.ok) throw new Error(r.status === 401 ? 'the room word is wrong' : `it answered ${r.status}`);
    json(res, 200, {set: true, online: true, address, share: shareable(address), guests: await r.json()});
  } catch (e) {
    json(res, 200, {set: true, online: false, address,
      error: e.name === 'TimeoutError' || e.cause ? 'no answer' : e.message});
  }
}

// The room's QR code, for the board's room strip: it opens the room's join
// page with the room word filled in.
async function roomQr(res) {
  if (!process.env.ROOM || !process.env.A2A_TOKEN) return json(res, 404, {error: 'No room set.'});
  const svg = await QRCode.toString(`${shareable(process.env.ROOM)}/#word=${encodeURIComponent(process.env.A2A_TOKEN)}`,
    {type: 'svg', margin: 1, color: {dark: '#1d2a44', light: '#ffffff'}});
  res.writeHead(200, {'content-type': 'image/svg+xml', 'cache-control': 'no-cache'});
  res.end(svg);
}

// One draft from the practice inbox, so the approval card can show
// who it goes to and the full text before you say yes.
async function draft(res, id) {
  try {
    const box = JSON.parse(await readFile(join(WORKSPACE, 'mailbox.json'), 'utf8'));
    const d = [...box.drafts, ...box.sent].find(x => x.id === id);
    if (d) return json(res, 200, {id: d.id, to: d.to, subject: d.subject, body: d.body});
  } catch { /* no inbox yet */ }
  json(res, 404, {error: 'No such draft.'});
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://board');
  if (url.pathname.startsWith('/adk/')) return proxy(req, res, url.pathname.slice(4) + url.search);
  if (url.pathname === '/crew') return crewInfo(res);
  if (url.pathname === '/room') return roomInfo(res);
  if (url.pathname === '/room/qr.svg') return roomQr(res);
  if (url.pathname === '/workspace') return workspace(res);
  if (url.pathname.startsWith('/draft/')) return draft(res, decodeURIComponent(url.pathname.slice(7)));
  if (url.pathname.startsWith('/workspace/')) {
    const name = basename(decodeURIComponent(url.pathname)); // workspace only
    if (!name.endsWith('.md')) return json(res, 404, {error: 'Only notes.'});
    let text;
    try { text = await readFile(join(WORKSPACE, name), 'utf8'); }
    catch { return json(res, 404, {error: 'No such note.'}); }
    res.writeHead(200, {'content-type': 'text/plain; charset=utf-8'});
    return res.end(text);
  }
  const file = url.pathname === '/' ? 'index.html' : basename(url.pathname);
  let body;
  try { body = await readFile(join(HERE, file)); }
  catch { return json(res, 404, {error: 'Not found'}); }
  res.writeHead(200, {'content-type': (TYPES[extname(file)] ?? 'text/plain') + '; charset=utf-8'});
  res.end(body);
// localhost only: the board can run your crew, so other laptops on the Wi-Fi must not reach it.
}).listen(PORT, 'localhost', () => console.log(`Crew board: http://localhost:${PORT}  (agents on ${ADK})`));

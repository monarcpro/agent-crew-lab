// The room's guest list. One laptop runs it (the host's); everyone who shares
// an agent signs in here, and every crew reads the list to find guests.
// Run in the lab folder:
//   A2A_TOKEN=<room word> npm run room      then put the join page on the projector
//
//   GET  /         -> the join page (anyone can open it; it shows nothing secret on its own)
//   GET  /qr.svg   -> a QR code that opens the join page with the room word filled in
//   POST /join  {url, owner}  -> reads that agent's card and puts it on the list
//   POST /leave {url}         -> takes it off (share.mjs does this when you stop it)
//   GET  /guests              -> everyone who signed in during the last 90 s
// Everything except the join page itself needs the room word.
import 'dotenv/config'; // the room word can also live in .env as A2A_TOKEN
import {createServer} from 'node:http';
import {networkInterfaces} from 'node:os';
import {readFile} from 'node:fs/promises';
import QRCode from 'qrcode';

const PORT = Number(process.env.ROOM_PORT ?? 8010);
const WORD = process.env.A2A_TOKEN;
if (!WORD) throw new Error('Set A2A_TOKEN to the room word first.');

// This laptop's Wi-Fi address goes in the QR code. With more than one
// network, the first is used; set ROOM_HOST to pick another.
const IPS = Object.values(networkInterfaces()).flat()
  .filter(i => i?.family === 'IPv4' && !i.internal).map(i => i.address);
const HOST = process.env.ROOM_HOST ?? IPS[0] ?? 'localhost';
const ADDRESS = `http://${HOST}:${PORT}`;
// The QR opens the join page. The word rides after the #, so the phone shows
// it but browsers never send that part to a server.
const JOIN = `${ADDRESS}/#word=${encodeURIComponent(WORD)}`;
const QR_SVG = await QRCode.toString(JOIN, {type: 'svg', margin: 1,
  color: {dark: '#1d2a44', light: '#ffffff'}});
const PAGE = (await readFile(new URL('room.html', import.meta.url), 'utf8'))
  .replaceAll('{{ADDRESS}}', ADDRESS);

const guests = new Map(); // agent address -> what the list shows

const send = (res, status, value) => {
  res.writeHead(status, {'content-type': 'application/json'});
  res.end(JSON.stringify(value));
};

// Tool names must be plain words, and two people may both call theirs "poet".
function nameFor(url, cardName) {
  const base = String(cardName ?? 'guest').toLowerCase().replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '').slice(0, 30) || 'guest';
  const taken = new Set([...guests.values()].filter(g => g.url !== url).map(g => g.name));
  let name = base;
  for (let n = 2; taken.has(name); n++) name = `${base}_${n}`;
  return name;
}

async function join(body) {
  const url = new URL(body.url);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an http address.');
  // The list reads the card itself, so it shows what the agent says about itself.
  const card = await (await fetch(new URL('/.well-known/agent-card.json', url),
    {signal: AbortSignal.timeout(3000)})).json();
  const old = guests.get(url.origin);
  guests.set(url.origin, {
    name: old?.name ?? nameFor(url.origin, card.name),
    // other people's words end up in every crew's prompt: keep them short
    description: String(card.description ?? '').slice(0, 200),
    skills: (card.skills ?? []).map(s => String(s.description || s.name).slice(0, 120)).slice(0, 5),
    owner: String(body.owner ?? '').slice(0, 40),
    url: url.origin,
    joined: old?.joined ?? Date.now(),
    seen: Date.now(),
  });
  if (!old) console.log(`+ ${guests.get(url.origin).name} (${body.owner || url.host})`);
}

createServer(async (req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    res.writeHead(200, {'content-type': 'text/html; charset=utf-8'});
    return res.end(PAGE);
  }
  if (req.headers.authorization !== `Bearer ${WORD}`) return send(res, 401, {error: 'Wrong room word.'});
  if (req.method === 'GET' && req.url === '/qr.svg') {
    res.writeHead(200, {'content-type': 'image/svg+xml'});
    return res.end(QR_SVG);
  }
  if (req.method === 'GET' && req.url === '/guests') {
    for (const [url, g] of guests) if (Date.now() - g.seen > 90_000) {
      guests.delete(url); console.log(`- ${g.name} (gone quiet)`);
    }
    return send(res, 200, [...guests.values()].map(({seen, ...g}) => g));
  }
  if (req.method === 'POST' && (req.url === '/join' || req.url === '/leave')) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      const body = JSON.parse(raw || '{}');
      if (req.url === '/leave') {
        const g = guests.get(new URL(body.url).origin);
        if (g) { guests.delete(g.url); console.log(`- ${g.name} (left)`); }
      } else await join(body);
      return send(res, 200, {ok: true});
    } catch (e) {
      return send(res, 400, {error: `Could not read the agent card: ${e.message}`});
    }
  }
  send(res, 404, {error: 'Not found.'});
}).listen(PORT, '0.0.0.0', async () => {
  console.log('Room guest list is open.\n');
  console.log(`  Put the join page on the projector:  ${JOIN}`);
  console.log(`  Crews put these two lines in .env:    ROOM=${ADDRESS}`);
  console.log(`                                        A2A_TOKEN=${WORD}\n`);
  console.log(await QRCode.toString(JOIN, {type: 'terminal', small: true}));
  console.log('Scan it with a phone to open the join page. The QR code holds the room word,');
  console.log('so show it to the room only.');
  const others = IPS.filter(ip => ip !== HOST);
  if (others.length) console.log(`Other addresses on this laptop: ${others.join(', ')} (set ROOM_HOST to use one)`);
  console.log('');
});

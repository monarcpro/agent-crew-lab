// Nova's Crew · the board's script.
// Every job runs on the ADK server (adk web) through /adk, so the same
// session is open in the dev console too.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g,
  c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const cut = (s, n = 70) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// ---------- the crew's look ----------
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="g-nova" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#f58a2a"/></linearGradient>
  <linearGradient id="g-orbit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc0ff"/><stop offset="1" stop-color="#2f6fe0"/></linearGradient>
  <linearGradient id="g-comet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6be6c6"/><stop offset="1" stop-color="#12a07c"/></linearGradient>
  <linearGradient id="g-tail" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fdcbc"/><stop offset="1" stop-color="#5fdcbc" stop-opacity="0"/></linearGradient>
  <linearGradient id="g-rocket" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a80"/><stop offset="1" stop-color="#e2434a"/></linearGradient>
  <linearGradient id="g-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd25e"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>
  <linearGradient id="g-astro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a2ff"/><stop offset="1" stop-color="#6b4ff0"/></linearGradient>
</defs></svg>`;

const face = (x, y, gap = 5, dark = '#3a2413') => `
  <circle cx="${x - gap}" cy="${y}" r="2.4" fill="${dark}"/><circle cx="${x + gap}" cy="${y}" r="2.4" fill="${dark}"/>
  <circle cx="${x - gap + .8}" cy="${y - .8}" r=".8" fill="#fff"/><circle cx="${x + gap + .8}" cy="${y - .8}" r=".8" fill="#fff"/>
  <path d="M${x - 3.4} ${y + 4.6} Q${x} ${y + 7.8} ${x + 3.4} ${y + 4.6}" fill="none" stroke="${dark}" stroke-width="1.9" stroke-linecap="round"/>
  <circle cx="${x - gap - 3.5}" cy="${y + 4}" r="2.2" fill="#ff8f8f" opacity=".45"/><circle cx="${x + gap + 3.5}" cy="${y + 4}" r="2.2" fill="#ff8f8f" opacity=".45"/>`;

const ART = {
  nova: `<svg viewBox="0 0 64 64"><path d="M32 6l7.4 16.6 18 1.8-13.6 12.2 4 17.8L32 45.2l-15.8 9.2 4-17.8L6.6 24.4l18-1.8z"
    fill="url(#g-nova)" stroke="url(#g-nova)" stroke-width="5" stroke-linejoin="round"/>${face(32, 32)}</svg>`,
  orbit: `<svg viewBox="0 0 64 64"><g transform="rotate(-14 32 37)">
    <path d="M5 37a27 8 0 0 1 54 0" fill="none" stroke="#ffc94d" stroke-width="3.5" stroke-linecap="round"/></g>
    <circle cx="32" cy="32" r="17" fill="url(#g-orbit)"/>
    <circle cx="25" cy="22" r="3" fill="#fff" opacity=".35"/>${face(32, 29, 5, '#13284d')}
    <g transform="rotate(-14 32 37)"><path d="M5 37a27 8 0 0 0 54 0" fill="none" stroke="#ffc94d" stroke-width="3.5" stroke-linecap="round"/></g></svg>`,
  comet: `<svg viewBox="0 0 64 64">
    <path d="M30 30L6 56l8-4-4 9 14-14-2 7 14-13z" fill="url(#g-tail)" opacity=".9"/>
    <path d="M28 26L4 40l9 0-6 7 18-11z" fill="url(#g-tail)" opacity=".55"/>
    <circle cx="39" cy="25" r="15" fill="url(#g-comet)"/>${face(39, 23, 5, '#0b3b2e')}</svg>`,
  rocket: `<svg viewBox="0 0 64 64">
    <path d="M27 47q5 15 10 0z" fill="url(#g-flame)"/>
    <path d="M22 35l-9 12 9-2zM42 35l9 12-9-2z" fill="#c8323a"/>
    <path d="M32 5c10 7 13 21 11 42H21C19 26 22 12 32 5z" fill="url(#g-rocket)"/>
    <circle cx="32" cy="26" r="8.5" fill="#e8f4ff" stroke="#fff" stroke-width="2"/>
    <circle cx="29" cy="25" r="1.7" fill="#4a1d1f"/><circle cx="35" cy="25" r="1.7" fill="#4a1d1f"/>
    <path d="M29.6 28.6q2.4 2.2 4.8 0" fill="none" stroke="#4a1d1f" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  astro: `<svg viewBox="0 0 64 64">
    <path d="M32 22v-9" stroke="#6b4ff0" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="11" r="3.5" fill="#ffc94d"/>
    <rect x="3" y="27" width="15" height="12" rx="2" fill="#7cc0ff" stroke="#3f7fe0" stroke-width="1.5"/>
    <path d="M8 27v12M13 27v12M3 33h15" stroke="#3f7fe0" stroke-width="1.2"/>
    <rect x="46" y="27" width="15" height="12" rx="2" fill="#7cc0ff" stroke="#3f7fe0" stroke-width="1.5"/>
    <path d="M51 27v12M56 27v12M46 33h15" stroke="#3f7fe0" stroke-width="1.2"/>
    <path d="M18 33h4M42 33h4" stroke="#6b4ff0" stroke-width="2.5"/>
    <rect x="20" y="20" width="24" height="26" rx="8" fill="url(#g-astro)"/>${face(32, 31, 5, '#22134f')}</svg>`,
};
// Guests from other laptops arrive in flying saucers, each in its own colour.
const guestColor = name => `hsl(${[...String(name)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)} 70% 52%)`;
const ufo = color => `<svg viewBox="0 0 64 64">
    <path d="M32 21v-7" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="12" r="3" fill="#ffc94d"/>
    <ellipse cx="32" cy="38" rx="27" ry="9" fill="${color}"/>
    <path d="M17 36a15 15 0 0 1 30 0z" fill="#e4f3ff" stroke="#a9d2f2" stroke-width="1.5"/>
    <circle cx="25" cy="26" r="2" fill="#fff"/>${face(32, 28, 4.2, '#1d2a44')}
    <circle cx="12" cy="40" r="2" fill="#ffe08a"/><circle cx="22" cy="43.5" r="2" fill="#ffe08a"/>
    <circle cx="32" cy="44.5" r="2" fill="#ffe08a"/><circle cx="42" cy="43.5" r="2" fill="#ffe08a"/>
    <circle cx="52" cy="40" r="2" fill="#ffe08a"/></svg>`;
const DOC = `<svg viewBox="0 0 24 24" fill="none" stroke="#13a37f" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>`;
const TICK = `<svg viewBox="0 0 16 16" stroke="currentColor"><path d="M3.5 8.5l3 3 6-7"/></svg>`;
const CROSS = `<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>`;

const CREW = [
  {id: 'nova', name: 'Nova', role: 'Lead', color: '#f26b1d', idle: 'Ready for a job'},
  {id: 'orbit', name: 'Orbit', role: 'Research · Google Search', color: '#2f7cf6', idle: 'Ready to search'},
  {id: 'comet', name: 'Comet', role: 'Notes · your own tool', color: '#13a37f', idle: 'Ready to write'},
  {id: 'rocket', name: 'Rocket', role: 'Mail · MCP + your OK', color: '#e5484d', idle: 'Inbox ready'},
  {id: 'astro', name: 'Astro', role: 'Room link · A2A', color: '#7a5af8', idle: 'No room set'},
];
const byId = Object.fromEntries(CREW.map(m => [m.id, m]));
// ADK agent names in agent.js → crew members on the board
const AGENT = {lead: 'nova', researcher: 'orbit', mail: 'rocket'};
const TOOL = {researcher: 'orbit', save_note: 'comet', read_note: 'comet'};
const memberFor = (author) => AGENT[author] ?? 'nova';
// Room guests are Nova's tools named guest_<name>; Astro carries the call.
const guestOf = (tool) => tool?.startsWith('guest_') ? tool.slice(6) : null;

// ---------- state ----------
const USER = 'user', APP = 'agent';
let info = {adk: 'http://localhost:8000'};
let sessionId = localStorage.getItem('crew.session') || null;
let running = false, abort = null, startedAt = 0, tick = null;
let activeAgent = 'lead';
const calls = new Map();      // function call id → {member, name, args, row}
const touched = new Set();    // members that worked on this job
let bubble = null;            // the crew message being written right now
const memberStatus = {};
let room = {set: false};      // the room's guest list, from /room
const guestState = new Map(); // guest name → {state, status} for this job
let roomKey = '';             // what the guest row shows now
let astroIdleText = '';
let emptyKey = '';            // which job ideas the empty chat shows

// ---------- crew row ----------
function drawCrew() {
  $('#crew').innerHTML = CREW.map(m => `
    <article class="member" id="m-${m.id}" style="--c:${m.color}" data-state="idle">
      <span class="ring" aria-hidden="true"></span>
      <span class="badge" aria-hidden="true">${TICK}</span>
      <div class="avatar">${ART[m.id]}</div>
      <strong>${m.name}</strong>
      <span class="role">${esc(m.role)}</span>
      <span class="status" id="s-${m.id}">${esc(m.idle)}</span>
    </article>`).join('');
  $('#brandMark').innerHTML = ART.nova;
}
function setStatus(id, text) { memberStatus[id] = text; $(`#s-${id}`).textContent = text; }

function refreshCrew() {
  const pending = {};
  for (const c of calls.values()) if (c.state === 'running') pending[c.member] = (pending[c.member] ?? 0) + 1;
  const waiting = [...calls.values()].some(c => c.state === 'waiting');
  const thinker = memberFor(activeAgent);
  for (const m of CREW) {
    const el = $(`#m-${m.id}`);
    let state = 'idle';
    if (m.id === 'astro' && !pending.astro && !(room.set && room.online)) state = 'off';
    else if (m.id === 'rocket' && waiting) state = 'waiting';
    else if (pending[m.id]) state = 'working';
    else if (running && !waiting && m.id === thinker && !Object.keys(pending).length) state = 'working';
    else if (running && m.id === 'nova' && thinker === 'nova' && Object.keys(pending).length) {
      state = 'idle'; // Nova waits while the crew works
      setStatus('nova', `Waiting for ${Object.keys(pending).map(id => byId[id].name).join(' and ')}…`);
    }
    else if (touched.has(m.id)) state = 'done';
    el.dataset.state = state;
    // "Thinking…" only while it's true
    if (state !== 'working' && /^(Thinking|Working)…$/.test(memberStatus[m.id] ?? ''))
      setStatus(m.id, m.id === 'nova' && thinker !== 'nova' ? `Handed over to ${byId[thinker].name}` : 'Done');
  }
  if (running && !Object.keys(pending).length && !waiting) {
    const t = byId[thinker];
    if (!memberStatus[t.id] || /^(Ready|Inbox ready|Done|Not)/.test(memberStatus[t.id]) || touched.has(t.id))
      setStatus(t.id, t.id === 'nova' ? 'Thinking…' : 'Working…');
  }
}

// ---------- live steps ----------
function describe(name, args = {}, member) {
  const who = byId[member]?.name ?? 'Nova';
  const guest = guestOf(name);
  if (guest) return [`Nova asks ${guest} · ${laptopOf(guest)}`, args.request];
  switch (name) {
    case 'researcher': return [`Orbit is researching`, args.request];
    case 'save_note': return [`Comet saves to ${args.file ?? 'a note'}`, args.text];
    case 'read_note': return [`Comet reads ${args.file ?? 'a note'}`];
    case 'transfer_to_agent': return [`Nova hands over to ${byId[memberFor(args.agent_name)]?.name ?? args.agent_name}`];
    case 'list_emails': case 'GMAIL_FETCH_EMAILS': return [`${who} checks the inbox`];
    case 'read_email': case 'GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID': return [`${who} reads an email`, args.id ?? args.message_id];
    case 'create_draft': case 'GMAIL_CREATE_EMAIL_DRAFT': return [`${who} drafts a reply`, args.body];
    case 'list_drafts': case 'GMAIL_LIST_DRAFTS': return [`${who} lists the drafts`];
    case 'send_draft': case 'GMAIL_SEND_DRAFT': return [`${who} sends draft ${args.draft_id ?? ''}`.trim()];
    default: return [`${who} uses ${name}`, Object.keys(args).length ? JSON.stringify(args) : ''];
  }
}
function addStep(member, title, detail, state = 'running', art = ART[member]) {
  const list = $('#steps');
  list.querySelector('.steps-empty')?.remove();
  const li = document.createElement('li');
  li.className = 'step';
  li.dataset.state = state;
  li.innerHTML = `<span class="mini">${art}</span>
    <span class="what">${esc(title)}${detail ? `<small>${esc(cut(detail, 90))}</small>` : ''}</span>
    <span class="state">${state === 'no' ? CROSS : TICK}</span>`;
  list.append(li);
  list.scrollTop = list.scrollHeight;
  return li;
}
function setStep(li, state) {
  if (!li) return;
  li.dataset.state = state;
  li.querySelector('.state').innerHTML = state === 'no' ? CROSS : TICK;
}
function clearSteps() {
  $('#steps').innerHTML = '<li class="steps-empty">Steps show up here while the crew works.</li>';
  calls.clear(); touched.clear();
  for (const name of guestState.keys()) setGuest(name, 'idle', 'Ready');
  guestState.clear();
  for (const m of CREW) setStatus(m.id, m.id === 'astro' ? astroIdle() : m.idle);
}
function astroIdle() {
  const n = room.guests?.length ?? 0;
  astroIdleText = !room.set ? 'No room set' : !room.online ? 'Room not reachable'
    : n ? `${n} guest${n > 1 ? 's' : ''} in the room` : 'No guests yet';
  return astroIdleText;
}

// ---------- the room: other people's agents ----------
const guestInfo = (name) => room.guests?.find(g => g.name === name);
const laptopOf = (name) => { const g = guestInfo(name); return g?.owner ? `${g.owner}'s laptop` : 'another laptop'; };

function guestCard(g, fresh) {
  const color = guestColor(g.name);
  return `<button type="button" class="guest${fresh ? ' fresh' : ''}" data-guest="${esc(g.name)}"
      data-state="idle" style="--c:${color}" title="${esc(g.description)}">
    <span class="ufo">${ufo(color)}<span class="ring" aria-hidden="true"></span></span>
    <span class="g-text">
      <span class="g-name"><b>${esc(g.name)}</b><small>${esc(laptopOf(g.name))}</small></span>
      <span class="g-about">${esc(g.description)}</span>
      <span class="g-status">${fresh ? 'Just joined' : 'Ready'}</span>
    </span></button>`;
}
function setGuest(name, state, status) {
  guestState.set(name, {state, status});
  const el = document.querySelector(`.guest[data-guest="${CSS.escape(name)}"]`);
  if (!el) return;
  el.dataset.state = state;
  el.querySelector('.g-status').textContent = status;
}
function drawRoom() {
  const box = $('#guests');
  const n = room.guests?.length ?? 0;
  $('#roomCount').textContent = room.online ? String(n) : '';
  $('#roomWhere').textContent = room.set ? `Guest list: ${room.address.replace(/^https?:\/\//, '')}` : '';
  // the room's QR code: others scan it to open the join page
  const qr = $('#roomQr');
  qr.hidden = !(room.set && room.online);
  const src = room.set ? `/room/qr.svg?room=${encodeURIComponent(room.address)}` : '';
  if (src && qr.dataset.src !== src) { qr.dataset.src = src; qr.querySelector('img').src = src; }
  const say = (key, html) => {
    if (roomKey === key) return;
    roomKey = key;
    box.innerHTML = `<p class="room-empty">${html}</p>`;
  };
  if (!room.set) return say(':none', 'No room yet. Put the guest list\'s address in <code>.env</code> as ' +
    '<code>ROOM</code>, and the room word as <code>A2A_TOKEN</code>.');
  if (!room.online) return say(`:down ${room.error}`, `Can't reach the guest list at ${esc(room.address)} ` +
    `(${esc(room.error)}). Is <code>npm run room</code> running there?`);
  if (!n) return say(':empty', 'Nobody is sharing an agent yet. Run <code>npm run share</code> to be the first.');
  const key = room.guests.map(g => `${g.name}|${g.owner}|${g.description}`).join('\n');
  if (key === roomKey) return;
  // anyone not on the row before just arrived (not on the first draw, or when the list comes back)
  const before = !roomKey || roomKey === ':none' || roomKey.startsWith(':down') ? null
    : new Set([...box.querySelectorAll('.guest')].map(el => el.dataset.guest));
  roomKey = key;
  box.innerHTML = room.guests.map(g => guestCard(g, before && !before.has(g.name))).join('');
  for (const [name, s] of guestState) setGuest(name, s.state, s.status);
  setTimeout(() => box.querySelectorAll('.guest.fresh').forEach(el => {
    el.classList.remove('fresh');
    if (!guestState.has(el.dataset.guest)) el.querySelector('.g-status').textContent = 'Ready';
  }), 8000);
}
async function loadRoom() {
  try { room = await (await fetch('/room')).json(); } catch { return; } // board server restarting
  drawRoom();
  if (!memberStatus.astro || memberStatus.astro === astroIdleText) setStatus('astro', astroIdle());
  refreshCrew();
  if ($('#thread .empty')) showEmpty(); // the chips depend on who is in the room
}
function openGuest(name) {
  const g = guestInfo(name);
  if (!g) return;
  const color = guestColor(g.name);
  const skills = (g.skills ?? []).filter(s => s && s !== g.description);
  $('#noteTitle').textContent = `${g.name} · ${laptopOf(g.name)}`;
  $('#noteBody').innerHTML = `<div class="guest-card" style="--c:${color}">
      <div class="big">${ufo(color)}</div>
      <p class="about">${esc(g.description)}</p>
      ${skills.length ? `<ul>${skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <p class="meta">From its agent card. Nova reads the same words to decide when to hire ${esc(g.name)}.</p>
      <p class="meta">Address <code>${esc(g.url)}</code> · joined ${ago(g.joined)}</p>
      <button class="btn dark" type="button" id="hireGuest">Give ${esc(g.name)} a job</button>
    </div>`;
  $('#noteView').showModal();
  $('#hireGuest').onclick = () => {
    $('#noteView').close();
    $('#job').value = `Ask ${g.name} to `;
    growInput(); $('#job').focus();
  };
}
function openRoomQr() {
  $('#noteTitle').textContent = 'Join this room';
  $('#noteBody').innerHTML = `<div class="join-card">
      <img src="${esc($('#roomQr').dataset.src)}" alt="QR code that opens the room's join page">
      <p>Scan it with a phone to open the room's join page: the two <code>.env</code> lines with the
        room word, how to share an agent, and who is in the room.</p>
      <p><code>ROOM=${esc(room.share ?? room.address)}</code></p>
    </div>`;
  $('#noteView').showModal();
}
// A guest's reply, folded into the conversation (Nova passes it on too).
function visitCard(name, text, secs) {
  hideEmpty();
  const color = guestColor(name);
  const el = document.createElement('details');
  el.className = 'visit';
  el.style.setProperty('--c', color);
  el.innerHTML = `<summary><span class="ufo">${ufo(color)}</span>
      <span><b>${esc(name)}</b> answered from ${esc(laptopOf(name))}</span>
      ${secs ? `<small>${secs.toFixed(1)} s</small>` : ''}<span class="toggle"></span></summary>
    <div class="md">${md(text)}</div>`;
  $('#thread').append(el); scrollDown();
}
const stamp = (e) => e?.timestamp ? (e.timestamp < 1e12 ? e.timestamp * 1000 : e.timestamp) : null;

// ---------- thread ----------
function md(src) {
  const blocks = String(src ?? '').replace(/\r/g, '').split(/```/);
  return blocks.map((b, i) => i % 2 ? `<pre><code>${esc(b.replace(/^[a-z]*\n/, ''))}</code></pre>` : mdText(b)).join('');
}
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function mdText(text) {
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    let m;
    if (!line.trim()) { close(); continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)/))) { close(); out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); }
    else if ((m = line.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^>\s?(.*)/))) { close(); out.push(`<blockquote>${inline(m[1])}</blockquote>`); }
    else if (/^-{3,}$/.test(line)) { close(); out.push('<hr>'); }
    else { close(); out.push(`<p>${inline(line)}</p>`); }
  }
  close();
  return out.join('');
}

function hideEmpty() { $('#thread .empty')?.remove(); }
function scrollDown() { const t = $('#thread'); t.scrollTop = t.scrollHeight; }

function userBubble(text) {
  hideEmpty();
  const el = document.createElement('div');
  el.className = 'msg user';
  el.innerHTML = `<div class="bubble md">${md(text)}</div>`;
  $('#thread').append(el); scrollDown();
}
function crewBubble(member) {
  hideEmpty();
  const el = document.createElement('div');
  el.className = 'msg crew';
  el.innerHTML = `<div class="who">${ART[member]}</div>
    <div class="bubble"><div class="name">${byId[member].name}</div><div class="md body"></div></div>`;
  $('#thread').append(el);
  return {el, member, text: '', body: el.querySelector('.body')};
}
function errorBubble(text) {
  hideEmpty();
  const el = document.createElement('div');
  el.className = 'msg error';
  el.innerHTML = `<div class="bubble">${esc(text)}</div>`;
  $('#thread').append(el); scrollDown();
}

function showEmpty() {
  const chips = [
    ['Research', 'Research Agent2Agent (A2A) and save 5 facts to a2a.md'],
    ['Mail', 'Check my inbox and draft replies to the emails that need one'],
    ['Notes', 'Read a2a.md and give me the 3 most useful facts'],
  ];
  const guests = room.online ? room.guests ?? [] : [];
  if (guests.length === 1) chips.push(['Guest', `Ask ${guests[0].name} for help with something about DevFest Nagpur`]);
  if (guests.length > 1) chips.push(['Guests', 'Pick two guests in the room and give each one a small job about DevFest Nagpur']);
  const key = chips.map(c => c[1]).join('\n');
  if ($('#thread .empty') && key === emptyKey) return; // already showing these
  emptyKey = key;
  $('#thread').innerHTML = `<div class="empty">
    <div class="hero">${ART.nova}</div>
    <h3>Give the crew a job</h3>
    <p>Nova plans it and hands each part to the right crew member. Anything that sends email waits for your OK.</p>
    <div class="chips">${chips.map(([k, t]) => `<button class="chip" type="button" data-job="${esc(t)}"><b>${k}</b>${esc(t)}</button>`).join('')}</div>
  </div>`;
}

// ---------- approval ----------
async function approvalCard(fc, answered) {
  hideEmpty();
  const original = fc.args?.originalFunctionCall ?? {};
  const el = document.createElement('div');
  el.className = 'approve';
  el.id = `ok-${fc.id}`;
  let detail = `<p><code>${esc(original.name)}</code> ${esc(JSON.stringify(original.args ?? {}))}</p>`;
  const draftId = original.args?.draft_id;
  if (draftId) {
    try {
      const r = await fetch(`/draft/${encodeURIComponent(draftId)}`);
      if (r.ok) {
        const d = await r.json();
        detail = `<p><b>To:</b> ${esc(d.to)}<br><b>Subject:</b> ${esc(d.subject)}</p>
          <div class="md mail">${md(d.body)}</div>`;
      }
    } catch { /* keep the plain version */ }
  }
  el.innerHTML = `<h4>Rocket wants to send an email</h4>${detail}
    <div class="row">
      <button class="btn yes" type="button">Send it</button>
      <button class="btn no" type="button">Don't send</button>
    </div>
    <p class="answer" hidden></p>`;
  const answer = (yes) => {
    el.dataset.answer = yes ? 'yes' : 'no';
    const a = el.querySelector('.answer');
    a.hidden = false;
    a.textContent = yes ? 'You said yes.' : 'You said no. Nothing was sent.';
  };
  if (answered !== undefined) answer(answered);
  el.querySelector('.yes').onclick = () => { answer(true); respond(fc, true); };
  el.querySelector('.no').onclick = () => { answer(false); respond(fc, false); };
  $('#thread').append(el); scrollDown();
}
function respond(fc, confirmed) {
  if (running) return;
  const c = calls.get(fc.id);
  if (c) c.state = confirmed ? 'done' : 'no';
  const orig = calls.get(c?.origId);
  if (orig) orig.state = confirmed ? 'running' : 'no';
  setStep(c?.row, confirmed ? 'running' : 'no');
  setStatus('rocket', confirmed ? 'Sending…' : 'Stopped: you said no');
  run({role: 'user', parts: [{functionResponse: {id: fc.id, name: fc.name,
    response: {confirmed, payload: fc.args?.originalFunctionCall?.args ?? {}}}}]});
}

// ---------- events from ADK ----------
const answeredConfirmations = new Map();

function handle(event, {replay = false} = {}) {
  if (event.error) { errorBubble(event.error); return; }
  if (event.errorCode || event.errorMessage) {
    errorBubble(`${event.errorCode ?? 'Error'}: ${event.errorMessage ?? ''}`);
    return;
  }
  const parts = event.content?.parts ?? [];
  const author = event.author;

  if (author === 'user') {
    const text = parts.filter(p => p.text).map(p => p.text).join('\n');
    if (text && replay) { clearSteps(); userBubble(text); }
    for (const p of parts) if (p.functionResponse?.name === 'adk_request_confirmation')
      answeredConfirmations.set(p.functionResponse.id, Boolean(p.functionResponse.response?.confirmed));
    return;
  }

  const member = memberFor(author);
  // Who holds the conversation: whoever last spoke or called a tool.
  // (A hand-over's result is still signed by the lead, so results don't count.)
  if (AGENT[author] && parts.some(p => p.functionCall || (p.text && !p.thought))) activeAgent = author;
  touched.add(member);

  // text, streamed in pieces when partial
  const text = parts.filter(p => p.text && !p.thought).map(p => p.text).join('');
  if (text) {
    if (!bubble || bubble.member !== member || bubble.closed) bubble = crewBubble(member);
    bubble.text = event.partial ? bubble.text + text : text;
    bubble.body.innerHTML = md(bubble.text);
    bubble.body.classList.toggle('typing', Boolean(event.partial));
    if (!event.partial) bubble.closed = true;
    scrollDown();
  }
  if (event.partial) return;

  for (const p of parts) {
    const fc = p.functionCall;
    if (fc) {
      if (fc.name === 'adk_request_confirmation') {
        // The tool that wants a yes already has a row: reuse it.
        const known = answeredConfirmations.get(fc.id);
        const origId = fc.args?.originalFunctionCall?.id;
        const orig = calls.get(origId);
        const state = known === undefined ? 'waiting' : known ? 'done' : 'no';
        const row = orig?.row ?? addStep('rocket', 'Rocket waits for your OK', fc.args?.toolConfirmation?.hint, state);
        if (orig) { orig.state = state; setStep(row, state); }
        calls.set(fc.id, {member: 'rocket', name: fc.name, row, origId, state});
        if (known === undefined) setStatus('rocket', 'Waiting for your OK');
        approvalCard(fc, known);
        continue;
      }
      const guest = guestOf(fc.name);
      const target = fc.name === 'transfer_to_agent' ? 'nova' : TOOL[fc.name] ?? (guest ? 'astro' : member);
      const [title, detail] = describe(fc.name, fc.args ?? {}, target);
      const transfer = fc.name === 'transfer_to_agent';
      const state = transfer || replay ? 'done' : 'running';
      const row = addStep(target, title, detail, state, guest ? ufo(guestColor(guest)) : undefined);
      calls.set(fc.id, {member: target, name: fc.name, args: fc.args, row, state, guest, at: stamp(event)});
      touched.add(target);
      setStatus(target, busyText(fc.name, fc.args ?? {}));
      if (guest && !replay) setGuest(guest, 'working', 'Working on Nova\'s job…');
      if (transfer) { activeAgent = fc.args?.agent_name ?? activeAgent; touched.add(memberFor(activeAgent)); }
      if (bubble) bubble.closed = true;
    }
    const fr = p.functionResponse;
    if (fr && fr.name !== 'adk_request_confirmation') {
      const c = calls.get(fr.id);
      const r = fr.response ?? {};
      const failed = r.error || r.status === 'error' || r.isError;
      // askFirst answers "waiting" first; the real result comes after your OK
      const held = event.actions?.requestedToolConfirmations?.[fr.id] || /approve/i.test(r.status ?? '');
      if (c && c.name !== 'transfer_to_agent') {
        c.state = held ? 'waiting' : failed ? 'no' : 'done';
        setStep(c.row, c.state);
        if (!held) setStatus(c.member, failed ? cut(`Stopped: ${r.error ?? 'see dev console'}`, 44) : doneText(c));
      }
      if (c?.guest) {
        const secs = c.at && stamp(event) ? (stamp(event) - c.at) / 1000 : null;
        const reply = typeof r.result === 'string' ? r.result : '';
        const ok = !failed && reply.trim();
        setGuest(c.guest, ok ? 'done' : 'no',
          ok ? `Answered${secs ? ` in ${secs.toFixed(1)} s` : ''}` : 'Did not answer');
        if (!ok) { c.state = 'no'; setStep(c.row, 'no'); setStatus('astro', `${c.guest} did not answer`); }
        else visitCard(c.guest, reply, secs);
      }
      if (fr.name === 'save_note' && !replay) loadWorkspace(true);
    }
  }
  if (!replay) refreshCrew();
}
function busyText(name, args) {
  if (guestOf(name)) {
    const n = [...calls.values()].filter(c => c.guest && c.state === 'running').length;
    return n > 1 ? `Asking ${n} guests…` : `Asking ${guestOf(name)}…`;
  }
  switch (name) {
    case 'researcher': return 'Searching the web…';
    case 'save_note': return `Writing ${args.file ?? 'a note'}…`;
    case 'read_note': return `Reading ${args.file ?? 'a note'}…`;
    case 'transfer_to_agent': return `Handed over to ${byId[memberFor(args.agent_name)]?.name ?? args.agent_name}`;
    case 'list_emails': case 'GMAIL_FETCH_EMAILS': return 'Checking the inbox…';
    case 'read_email': case 'GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID': return 'Reading an email…';
    case 'create_draft': case 'GMAIL_CREATE_EMAIL_DRAFT': return 'Drafting a reply…';
    case 'list_drafts': case 'GMAIL_LIST_DRAFTS': return 'Listing drafts…';
    case 'send_draft': case 'GMAIL_SEND_DRAFT': return 'Sending…';
    default: return `Using ${name}…`;
  }
}
function doneText(c) {
  if (c.guest) return `${c.guest} answered`;
  switch (c.name) {
    case 'researcher': return 'Found the facts';
    case 'save_note': return `Saved ${c.args?.file ?? 'the note'}`;
    case 'read_note': return `Read ${c.args?.file ?? 'the note'}`;
    case 'create_draft': case 'GMAIL_CREATE_EMAIL_DRAFT': return 'Draft ready';
    case 'send_draft': case 'GMAIL_SEND_DRAFT': return 'Email sent';
    default: return 'Done';
  }
}

// ---------- running a job ----------
async function ensureSession() {
  if (sessionId) return sessionId;
  const r = await fetch(`/adk/apps/${APP}/users/${USER}/sessions`, {
    method: 'POST', headers: {'content-type': 'application/json'}, body: '{}'});
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Could not start a session (${r.status})`);
  sessionId = (await r.json()).id;
  localStorage.setItem('crew.session', sessionId);
  updateConsoleLink();
  return sessionId;
}

async function run(newMessage) {
  if (running) return;
  running = true; setRunning(true);
  abort = new AbortController();
  startedAt = performance.now();
  tick = setInterval(showTimer, 200);
  refreshCrew();
  try {
    const sid = await ensureSession();
    const r = await fetch('/adk/run_sse', {
      method: 'POST', signal: abort.signal, headers: {'content-type': 'application/json'},
      body: JSON.stringify({appName: APP, userId: USER, sessionId: sid, newMessage, streaming: true}),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `The crew server answered ${r.status}`);
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      buf += dec.decode(value, {stream: true});
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
        const data = chunk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('');
        if (data) { try { handle(JSON.parse(data)); } catch (e) { console.warn('Bad event', e, data); } }
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError') errorBubble(e.message);
    else errorBubble('Stopped.');
  } finally {
    running = false; abort = null;
    clearInterval(tick); showTimer(true);
    for (const c of calls.values()) if (c.state === 'running') { c.state = 'no'; setStep(c.row, 'no'); }
    if (bubble) { bubble.body.classList.remove('typing'); bubble.closed = true; }
    setRunning(false);
    const waiting = [...calls.values()].some(c => c.state === 'waiting');
    if (!waiting && !/^Stopped/.test(memberStatus[memberFor(activeAgent)] ?? ''))
      setStatus(memberFor(activeAgent), memberFor(activeAgent) === 'nova' ? 'Job done' : 'Replied to you');
    refreshCrew();
    loadWorkspace(true);
  }
}

function send(text) {
  text = text.trim();
  if (!text || running) return;
  clearSteps();
  activeAgent = 'lead'; // ADK gives each new message to the lead first
  userBubble(text);
  $('#job').value = ''; growInput();
  run({role: 'user', parts: [{text}]});
}

function showTimer(final) {
  if (!startedAt) return;
  const s = (performance.now() - startedAt) / 1000;
  $('#timer').textContent = final === true ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
function setRunning(on) {
  const b = $('#send');
  b.dataset.mode = on ? 'stop' : 'send';
  b.setAttribute('aria-label', on ? 'Stop' : 'Send');
  b.innerHTML = on ? '<svg viewBox="0 0 20 20"><rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="currentColor" stroke="none"/></svg>'
    : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M4.5 9.5L10 4l5.5 5.5" /></svg>';
}

// ---------- workspace ----------
let seenNotes = null;
async function loadWorkspace(markNew) {
  try {
    const {notes, inbox} = await (await fetch('/workspace')).json();
    $('#inbox').innerHTML = inbox
      ? `Practice inbox: <b>${inbox.emails}</b> emails · <b>${inbox.drafts}</b> drafts · <b>${inbox.sent}</b> sent`
      : 'Practice inbox: not opened yet';
    const before = seenNotes ?? new Map();
    $('#notes').innerHTML = notes.length ? notes.map(n => `<li><button class="note${markNew && seenNotes && before.get(n.name) !== n.changed ? ' fresh' : ''}" type="button" data-note="${esc(n.name)}">
        <span class="doc">${DOC}</span><span>${esc(n.name)}</span><small>${ago(n.changed)}</small></button></li>`).join('')
      : '<li class="steps-empty">Notes Comet saves show up here.</li>';
    seenNotes = new Map(notes.map(n => [n.name, n.changed]));
  } catch { /* board server restarting */ }
}
function ago(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(ms).toLocaleDateString();
}
async function openNote(name) {
  $('#noteTitle').textContent = name;
  $('#noteBody').innerHTML = '<p>Loading…</p>';
  $('#noteView').showModal();
  const r = await fetch(`/workspace/${encodeURIComponent(name)}`);
  $('#noteBody').innerHTML = r.ok ? md(await r.text()) : '<p>Could not open this note.</p>';
}

// ---------- dev console + connection ----------
function updateConsoleLink() {
  const base = `${info.adk}/dev-ui/?app=${APP}`;
  $('#devConsole').href = sessionId ? `${base}&session=${sessionId}&userId=${USER}` : base;
}
async function checkConnection() {
  const conn = $('#conn');
  try {
    const apps = await (await fetch('/adk/list-apps')).json();
    const ok = Array.isArray(apps) && apps.includes(APP);
    conn.dataset.state = ok ? 'ok' : 'down';
    conn.querySelector('span').textContent = ok ? 'Crew online' : 'Agent not found';
  } catch {
    conn.dataset.state = 'down';
    conn.querySelector('span').textContent = 'Dev UI not running';
  }
}

// Reopen the last job after a reload: replay its events.
async function restore() {
  if (!sessionId) { showEmpty(); return; }
  const r = await fetch(`/adk/apps/${APP}/users/${USER}/sessions/${sessionId}`);
  if (!r.ok) { sessionId = null; localStorage.removeItem('crew.session'); updateConsoleLink(); showEmpty(); return; }
  const session = await r.json();
  const events = session.events ?? [];
  if (!events.length) { showEmpty(); return; }
  $('#thread').innerHTML = '';
  // Learn the answers first, so old approval cards come back answered.
  for (const e of events) for (const p of e.content?.parts ?? [])
    if (p.functionResponse?.name === 'adk_request_confirmation')
      answeredConfirmations.set(p.functionResponse.id, Boolean(p.functionResponse.response?.confirmed));
  for (const e of events) handle(e, {replay: true});
  for (const c of calls.values()) if (c.state === 'running') { c.state = 'done'; setStep(c.row, 'done'); }
  refreshCrew();
  scrollDown();
}

function newJob() {
  if (running) abort?.abort();
  sessionId = null;
  localStorage.removeItem('crew.session');
  activeAgent = 'lead'; bubble = null; startedAt = 0;
  $('#timer').textContent = '';
  clearSteps(); updateConsoleLink(); showEmpty(); refreshCrew();
  $('#job').focus();
}

function growInput() {
  const t = $('#job');
  t.style.height = 'auto';
  t.style.height = Math.min(t.scrollHeight, 140) + 'px';
}

// ---------- start ----------
document.body.insertAdjacentHTML('afterbegin', DEFS);
drawCrew();
try { info = {...info, ...(await (await fetch('/crew')).json())}; } catch { /* use defaults */ }
if (info.realGmail) byId.rocket.role = 'Mail · Gmail via Composio';
if (info.search === 'wikipedia') byId.orbit.role = 'Research · Wikipedia';
drawCrew();
await loadRoom();
setInterval(loadRoom, 5000); // people join and leave all the time
clearSteps();
updateConsoleLink();
refreshCrew();
checkConnection();
setInterval(() => { if (!running) checkConnection(); }, 15000);
loadWorkspace(false);
setInterval(() => loadWorkspace(true), 5000);
await restore();

$('#composer').addEventListener('submit', e => {
  e.preventDefault();
  if (running) abort?.abort(); else send($('#job').value);
});
$('#job').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#composer').requestSubmit(); }
});
$('#job').addEventListener('input', growInput);
$('#thread').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip) send(chip.dataset.job);
});
$('#notes').addEventListener('click', e => {
  const n = e.target.closest('.note');
  if (n) openNote(n.dataset.note);
});
$('#guests').addEventListener('click', e => {
  const g = e.target.closest('.guest');
  if (g) openGuest(g.dataset.guest);
});
$('#roomQr').onclick = openRoomQr;
$('#noteClose').onclick = () => $('#noteView').close();
$('#noteView').addEventListener('click', e => { if (e.target === $('#noteView')) $('#noteView').close(); });
$('#newJob').onclick = newJob;

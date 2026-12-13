// The practice inbox: a JSON file in workspace/, so nothing real is ever sent.
// Delete workspace/mailbox.json to start again from seed.json.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const SEED = join(dirname(fileURLToPath(import.meta.url)), 'seed.json');
const FILE = join(process.cwd(), 'workspace', 'mailbox.json');

async function load() {
  try { return JSON.parse(await readFile(FILE, 'utf8')); }
  catch { const box = JSON.parse(await readFile(SEED, 'utf8')); await save(box); return box; }
}
// Agents call tools in parallel (three drafts at once), so changes
// take turns: each one waits for the one before it to finish.
let last = Promise.resolve();
const oneAtATime = (fn) => (...args) => {
  const run = last.then(() => fn(...args));
  last = run.catch(() => {});
  return run;
};

async function save(box) {
  await mkdir(dirname(FILE), {recursive: true});
  await writeFile(FILE, JSON.stringify(box, null, 2));
}

export const listEmails = oneAtATime(async function listEmails(limit = 10) {
  const box = await load();
  return box.emails.slice().reverse().slice(0, limit).map(({id, from, subject, date, unread, body}) =>
    ({id, from, subject, date, unread, preview: body.slice(0, 80)}));
});

export const listDrafts = oneAtATime(async function listDrafts() {
  const box = await load();
  return box.drafts;
});

export const readEmail = oneAtATime(async function readEmail(id) {
  const box = await load();
  const email = box.emails.find(e => e.id === id);
  if (!email) return {error: `No email ${id}.`};
  email.unread = false;
  await save(box);
  return email;
});

// Replies only go to the person who wrote: this tool can't email anyone else.
export const createDraft = oneAtATime(async function createDraft(replyTo, body) {
  const box = await load();
  const email = box.emails.find(e => e.id === replyTo);
  if (!email) return {error: `No email ${replyTo}.`};
  const draft = {id: `d${box.drafts.length + box.sent.length + 1}`, replyTo,
    to: email.from, subject: `Re: ${email.subject}`, body};
  box.drafts.push(draft);
  await save(box);
  return draft;
});

export const sendDraft = oneAtATime(async function sendDraft(draftId) {
  const box = await load();
  const i = box.drafts.findIndex(d => d.id === draftId);
  if (i < 0) return {error: `No draft ${draftId}.`};
  const [draft] = box.drafts.splice(i, 1);
  box.sent.push({...draft, sentAt: new Date().toISOString()});
  await save(box);
  return {sent: true, to: draft.to, subject: draft.subject};
});

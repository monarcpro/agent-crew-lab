// One-time: connect a Gmail account to Composio. Use a spare account.
// Run:  npm run gmail
import 'dotenv/config';
import {gmailSession} from './composio.js';

const session = await gmailSession();
const request = await session.authorize('gmail');
console.log('Open this link, sign in with your SPARE Gmail and allow access:\n');
console.log(request.redirectUrl, '\n');
console.log('Waiting for you to finish (up to 3 minutes)...');
await request.waitForConnection(180_000);
console.log('Gmail connected. Restart the dev UI and talk to mail.');

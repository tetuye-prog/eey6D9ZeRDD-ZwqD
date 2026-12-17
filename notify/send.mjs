// Sends the scheduled "nudge" push for Yes/No Calendar (GitHub Actions).
// The push only says which time slot it is; the phone's service worker
// builds the actual message from the records stored on the phone.
import webpush from 'web-push';

const env = process.env;
// public key (not secret): the same one the app subscribes with
if (!env.VAPID_PUBLIC) env.VAPID_PUBLIC = 'BEkrSIWUTGTUOaJIgadVI7PXMpD99sG76VVZF_0MVfbF9gN-UwfV3VhW7j0kbnIOW0ZUkw0nBYsVfvLte65uKJM';
for (const k of ['VAPID_PRIVATE', 'NOTIFY_SUB']) {
  if (!env[k]) { console.log(`skip: secret ${k} is not set yet`); process.exit(0); }
}
const H = new Date(Date.now() + 9 * 3600 * 1000).getUTCHours();   // hour in Japan
const slot = env.SLOT || (H < 10 ? 'morning' : H < 15 ? 'noon' : H < 20 ? 'evening' : 'night');

let sub;
try { sub = JSON.parse(Buffer.from(env.NOTIFY_SUB.trim(), 'base64').toString('utf8')); }
catch (e) { sub = JSON.parse(env.NOTIFY_SUB); }

if (env.DRY_RUN) { console.log('DRY', slot, sub.endpoint.slice(0, 40)); process.exit(0); }
webpush.setVapidDetails('mailto:noreply@example.com', env.VAPID_PUBLIC, env.VAPID_PRIVATE);
try {
  await webpush.sendNotification(sub, JSON.stringify({ slot }), { TTL: 3 * 3600, urgency: 'normal' });
  console.log('sent', slot);
} catch (e) {
  console.log('push failed', e.statusCode, e.body);
  process.exit(e.statusCode === 404 || e.statusCode === 410 ? 0 : 1);
}

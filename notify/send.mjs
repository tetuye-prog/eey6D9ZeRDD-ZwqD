// Sends the scheduled "nudge" notification for Yes/No Calendar.
// Runs in GitHub Actions. Reads the (encrypted) cloud copy of the app's data,
// works out which calendars are still unconfirmed today and what was
// predicted for them, and sends one push notification whose wording depends
// on the time slot, the prediction, the streak and any running challenge.
// Once every shown calendar has been confirmed for today, nothing is sent.
import crypto from 'node:crypto';
import webpush from 'web-push';

const env = process.env;
const need = ['VAPID_PUBLIC', 'VAPID_PRIVATE', 'CRED_PRIVATE_KEY', 'NOTIFY_CREDS'];
for (const k of need) if (!env[k]) { console.log(`skip: secret ${k} is not set yet`); process.exit(0); }

// ---- credentials (RSA-OAEP encrypted in the app, pasted once as a secret)
const creds = JSON.parse(crypto.privateDecrypt(
  { key: env.CRED_PRIVATE_KEY, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
  Buffer.from(env.NOTIFY_CREDS.trim(), 'base64')).toString('utf8'));

// ---- cloud data (same AES-GCM scheme as the app)
const res = await fetch(`https://api.jsonbin.io/v3/b/${creds.binId}/latest`, { headers: { 'X-Master-Key': creds.apiKey } });
if (!res.ok) { console.log('cloud fetch failed', res.status); process.exit(1); }
const record = (await res.json()).record || {};
const key = crypto.createHash('sha256').update(`${creds.binId}:${creds.apiKey}`).digest();
const iv = Buffer.from(record.enc.iv, 'base64');
const ct = Buffer.from(record.enc.ct, 'base64');
const dec = crypto.createDecipheriv('aes-256-gcm', key, iv);
dec.setAuthTag(ct.subarray(ct.length - 16));
const data = JSON.parse(Buffer.concat([dec.update(ct.subarray(0, ct.length - 16)), dec.final()]).toString('utf8'));

const get = (k) => { try { return data[k] == null ? null : JSON.parse(data[k]); } catch (e) { return data[k]; } };

// ---- today in Japan
const now = new Date(Date.now() + 9 * 3600 * 1000);
const Y = now.getUTCFullYear(), M = now.getUTCMonth(), D = now.getUTCDate(), H = now.getUTCHours();
const slot = env.SLOT || (H < 10 ? 'morning' : H < 15 ? 'noon' : H < 20 ? 'evening' : 'night');

if (data['yesno:notify-on'] === '0') { console.log('notifications turned off in the app'); process.exit(0); }
const sub = get('yesno:push-sub');
if (!sub || !sub.endpoint) { console.log('no push subscription stored yet'); process.exit(0); }

const NAME = { a: 'Calendar', b: 'Alcohol', c: 'Exercise', d: 'Challenge' };
const GOOD = { a: 'no', b: 'no', c: 'yes', d: 'yes' };
const GOOD_ACT = { a: '誘惑に流されない', b: 'お酒を飲まない', c: '体を動かす', d: 'ひとつ挑戦する' };
const cals = ['a', 'b', 'c', 'd'].filter(c => c !== 'a' || data['yesno:calendar-enabled'] !== 'false');

const pad = (n) => String(n).padStart(2, '0');
function entryOf(cal, y, m, d) {
  const mk = cal === 'a' ? `yesno:${y}-${pad(m + 1)}` : `yesno:${cal}:${y}-${pad(m + 1)}`;
  const month = get(mk) || {};
  return month[d] ?? month[String(d)];
}
const ansOf = (e) => (!e ? undefined : typeof e === 'string' ? e : e.a);
const isPred = (e) => !!(e && typeof e === 'object' && e.p);
function streak(cal) {
  let n = 0;
  for (let i = 1; i < 2000; i++) {
    const dt = new Date(Date.UTC(Y, M, D - i));
    const e = entryOf(cal, dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
    if (!ansOf(e) || isPred(e) || ansOf(e) !== GOOD[cal]) break;
    n++;
  }
  return n;
}
function challenge(cal) {
  const c = get(`yesno:challenge:${cal}`);
  if (!c || c.cleared || !c.totalDays) return null;
  const done = c.completedDays || 0;
  return { done, left: Math.max(0, c.totalDays - done), total: c.totalDays, memo: c.memo || '' };
}

const items = [];
for (const cal of cals) {
  const e = entryOf(cal, Y, M, D);
  const a = ansOf(e);
  if (a && !isPred(e)) continue;                 // confirmed today: no message for this calendar
  const state = !a ? 'none' : a === GOOD[cal] ? 'good' : 'bad';
  items.push({ cal, state, n: streak(cal), ch: challenge(cal) });
}
if (!items.length) { console.log('everything confirmed today: nothing to send'); process.exit(0); }

const pick = (arr) => arr[(D + H + items.length) % arr.length];
function line(it) {
  const nm = NAME[it.cal], act = GOOD_ACT[it.cal], n = it.n;
  const T = {
    morning: {
      none: [`${nm}: 今日の予想がまだです。「${act}」予想で一日を始めましょう`, `${nm}: まず予想を1つ。決めるだけで行動が変わります`],
      good: [`${nm}: 予想は◎。${n ? `連続${n}日、` : ''}いいスタートです`, `${nm}: 「${act}」予想、その気持ちのまま1日を`],
      bad: [`${nm}: 予想は崩れる側。今日できる小さな工夫を1つだけ決めませんか`, `${nm}: まだ朝です。予想を「${act}」に変えてもOK`]
    },
    noon: {
      none: [`${nm}: 午後の前に、今日の予想を入れておきましょう`],
      good: [`${nm}: 午前は順調ですか?予想どおり午後も守りましょう`, `${nm}: 半分まで来ました。この調子で`],
      bad: [`${nm}: 予想は崩れる側。でもまだ半日あります。守る側に変えられます`, `${nm}: 午後のどこかで「${act}」時間を5分だけ作りましょう`]
    },
    evening: {
      none: [`${nm}: 夕方です。今日の予想・確定のどちらかを入れましょう`],
      good: [`${nm}: ここからが本番の時間帯。予想どおり守り切りましょう`, `${nm}: 夜まであと少し。${n ? `連続${n + 1}日目が見えています` : '今日を「できた日」に'}`],
      bad: [`${nm}: 夕方からでも間に合います。今日は「${act}」で締めませんか`, `${nm}: 予想より良い結果にする最後のチャンスです`]
    },
    night: {
      none: [`${nm}: 今日の結果を確定しましょう`],
      good: [`${nm}: 予想どおりなら確定を入れて${n ? `連続${n + 1}日` : '今日を記録'}に`, `${nm}: 守れた日はすぐ確定。気持ちよく一日を終えましょう`],
      bad: [`${nm}: 今日の確定を入れて、明日の作戦を1つ決めましょう`, `${nm}: 結果はどうでしたか?確定を入れて、明日は新しい1日に`]
    }
  };
  let s = pick(T[slot][it.state]);
  if (it.ch) s += ` 🔥チャレンジ${Math.min(it.ch.total, it.ch.done + 1)}日目・あと${it.ch.left}日`;
  return s;
}
const order = { bad: 0, none: 1, good: 2 };
items.sort((x, y) => (y.ch ? 1 : 0) - (x.ch ? 1 : 0) || order[x.state] - order[y.state]);
const TITLE = { morning: '🌅 今日の予想', noon: '☀️ お昼のひとこと', evening: '🌇 夕方のひとこと', night: '🌙 今日の確定' };
const title = (items.some(i => i.ch) ? '🔥チャレンジ中 ' : '') + TITLE[slot];
const body = items.slice(0, 3).map(line).join('\n');

if (env.DRY_RUN) { console.log('DRY', slot, '|', title, '|', body.replace(/\n/g, ' / ')); process.exit(0); }
webpush.setVapidDetails('mailto:noreply@example.com', env.VAPID_PUBLIC, env.VAPID_PRIVATE);
try {
  await webpush.sendNotification(sub, JSON.stringify({ title, body, tag: `yesno-${slot}` }), { TTL: 3 * 3600, urgency: 'normal' });
  console.log('sent', slot, '|', title, '|', body.replace(/\n/g, ' / '));
} catch (e) {
  console.log('push failed', e.statusCode, e.body);
  process.exit(e.statusCode === 404 || e.statusCode === 410 ? 0 : 1);
}

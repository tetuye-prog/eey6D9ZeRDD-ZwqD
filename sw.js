// Yes/No Calendar - service worker
// Strategy (v421): open instantly from the saved copy, refresh it in the
// background. The app file is large (~1.4 MB), so waiting for the network on
// every launch could leave the start screen hanging on a slow morning
// connection. When the background refresh finds a newer version it is saved
// and the open page is told, so it can offer a one-tap update.

const CACHE_NAME = 'yesno-calendar-shell-v2';
const APP_SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './badge-96.png', './badge-flame-96.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(APP_SHELL.map((u) => cache.add(u).catch(() => {}))))
      .catch(() => { /* ignore - offline caching is best-effort */ })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function savedCopy(request, isPage) {
  const cache = await caches.open(CACHE_NAME);
  let hit = await cache.match(request, { ignoreSearch: true });
  if (!hit && isPage) hit = (await cache.match('./', { ignoreSearch: true })) || (await cache.match('./index.html', { ignoreSearch: true }));
  return hit || null;
}

async function refresh(request, isPage, previous) {
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (!response || !response.ok || response.type !== 'basic') return response;
    const cache = await caches.open(CACHE_NAME);
    const copy = response.clone();
    await cache.put(request, copy.clone());
    if (isPage) {
      await cache.put('./', copy.clone()).catch(() => {});
      await cache.put('./index.html', copy).catch(() => {});
      const tag = (r) => r && (r.headers.get('etag') || r.headers.get('last-modified') || '');
      if (previous && tag(previous) && tag(previous) !== tag(response)) {
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        clients.forEach((c) => c.postMessage({ type: 'app-updated' }));
      }
    }
    return response;
  } catch (e) {
    return null;
  }
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // other sites (holiday API, fonts, cloud sync...) go straight to the network
  if (url.origin !== self.location.origin) return;
  const isPage = event.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);

  event.respondWith((async () => {
    const cached = await savedCopy(event.request, isPage);
    if (cached) {
      // answer at once; update the saved copy in the background
      event.waitUntil(refresh(event.request, isPage, cached));
      return cached;
    }
    // nothing saved yet (first launch / storage cleared): use the network
    const fresh = await refresh(event.request, isPage, null);
    if (fresh) return fresh;
    if (!isPage) return Response.error();
    return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px;text-align:center">'
      + '<p>通信できないため、アプリを読み込めませんでした。</p><p><button onclick="location.reload()" style="font-size:16px;padding:10px 18px">もう一度読み込む</button></p></body>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  })());
});

// v421 cache-first start / badges: round fish (v415) / My Mind yes=good (v424) / tomorrow-pred aware (v409)
// ---- scheduled nudges (the GitHub Actions "notify" workflow sends only the
// time slot; the message is built here from the records the app mirrors into
// IndexedDB, so nothing about the records ever leaves the phone) ----
function readMirror() {
  return new Promise((resolve) => {
    let req;
    try { req = indexedDB.open('yesno-notify', 1); } catch (e) { return resolve(null); }
    req.onupgradeneeded = () => { try { req.result.createObjectStore('kv'); } catch (e) {} };
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      try {
        const tx = req.result.transaction('kv', 'readonly');
        const g = tx.objectStore('kv').get('mirror');
        g.onsuccess = () => resolve(g.result || null);
        g.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    };
  });
}

// keep the latest message so the app can show it when it is opened
function saveLastNudge(n) {
  try {
    const req = indexedDB.open('yesno-notify', 1);
    req.onupgradeneeded = () => { try { req.result.createObjectStore('kv'); } catch (e) {} };
    req.onsuccess = () => {
      try { req.result.transaction('kv', 'readwrite').objectStore('kv').put({ title: n.title, body: n.body || '', at: Date.now() }, 'lastNudge'); } catch (e) {}
    };
  } catch (e) { /* ignore */ }
}

function buildNudge(slot, mirror) {
  const TITLE = { morning: '🌅 今日の予想', noon: '☀️ お昼のひとこと', evening: '🌇 夕方のひとこと', night: '🌙 今日の確定' };
  if (!mirror || !mirror.data) return { title: TITLE[slot] || 'Yes/No Calendar', body: 'アプリを開いて、今日の記録を確認しましょう。' };
  const data = mirror.data;
  const get = (k) => { try { return data[k] == null ? null : JSON.parse(data[k]); } catch (e) { return data[k]; } };
  const now = new Date();
  const Y = now.getFullYear(), M = now.getMonth(), D = now.getDate(), H = now.getHours();
  const NAME = { a: 'My Mind', b: 'Alcohol', c: 'Exercise', d: 'Challenge' };
  const GOOD = { a: 'yes', b: 'no', c: 'yes', d: 'yes' };
  const ACT = { a: '行動の前に心の中で確認する', b: 'お酒を飲まない', c: '体を動かす', d: 'ひとつ挑戦する' };
  const cals = ['a', 'b', 'c', 'd'].filter(c => c !== 'a' || data['yesno:calendar-enabled'] !== 'false');
  const pad = (n) => String(n).padStart(2, '0');
  const entryOf = (cal, y, m, d) => {
    const month = get(cal === 'a' ? `yesno:${y}-${pad(m + 1)}` : `yesno:${cal}:${y}-${pad(m + 1)}`) || {};
    return month[d] !== undefined ? month[d] : month[String(d)];
  };
  const ansOf = (e) => (!e ? undefined : typeof e === 'string' ? e : e.a);
  const isPred = (e) => !!(e && typeof e === 'object' && e.p);
  const streak = (cal) => {
    let n = 0;
    for (let i = 1; i < 400; i++) {
      const dt = new Date(Y, M, D - i);
      const e = entryOf(cal, dt.getFullYear(), dt.getMonth(), dt.getDate());
      if (!ansOf(e) || isPred(e) || ansOf(e) !== GOOD[cal]) break;
      n++;
    }
    return n;
  };
  const challenge = (cal) => {
    const c = get(`yesno:challenge:${cal}`);
    if (!c || c.cleared || !c.totalDays) return null;
    const done = c.completedDays || 0;
    return { done, left: Math.max(0, c.totalDays - done), total: c.totalDays };
  };
  // a prediction entered the day before ("明日の予想") is stored under its
  // own key until the app is opened on that day: treat it as today's prediction
  const todayKey = `${Y}-${pad(M + 1)}-${pad(D)}`;
  const items = [];
  for (const cal of cals) {
    let e = entryOf(cal, Y, M, D);
    if (!ansOf(e)) {
      const tp = data[`yesno:tomorrow-pred:${cal}:${todayKey}`];
      if (tp === 'yes' || tp === 'no') e = { a: tp, p: true };
    }
    const a = ansOf(e);
    if (a && !isPred(e)) continue;
    items.push({ cal, state: !a ? 'none' : a === GOOD[cal] ? 'good' : 'bad', n: streak(cal), ch: challenge(cal) });
  }
  if (!items.length) return { title: '🎉 今日は全部確定済み', body: 'おつかれさまでした。明日もこの調子で。', quiet: true };
  const pick = (arr) => arr[(D + H + items.length) % arr.length];
  const T = (nm, act, n) => ({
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
  });
  // 1/1: 朝の通知に「この曜日の先読み」を1つ。過去8回の同じ曜日で、確定(予想を除く)が4回以上あり、できた割合が50%未満のカレンダーがあれば、
  // 責めずに「先に小さく決めておく」ひとことを添える。設定(yesno:opt-nudge-weekday)でオフにでき、まだ確定していないカレンダーだけが対象
  const weekdayLine = () => {
    if (data['yesno:opt-nudge-weekday'] === '0') return '';
    const WD = ['日', '月', '火', '水', '木', '金', '土'];
    const SMALL = { a: '最初の1回だけ「行動の前に心の中で確認」を決めておく', b: '飲みたくなる時間より前に、ノンアルの飲み物を用意しておく', c: '5分だけ歩く時間を先に決めておく', d: 'いつもの半分の大きさで、始める時間を1つ決めておく' };
    let worst = null;
    for (const it of items) {
      let g = 0, n = 0;
      for (let w = 1; w <= 8; w++) {
        const dt = new Date(Y, M, D - 7 * w);
        const e = entryOf(it.cal, dt.getFullYear(), dt.getMonth(), dt.getDate());
        const a = ansOf(e);
        if (!a || isPred(e)) continue;
        n++; if (a === GOOD[it.cal]) g++;
      }
      if (n >= 4 && g / n < 0.5 && (!worst || g / n < worst.r)) worst = { cal: it.cal, r: g / n, g, n };
    }
    if (!worst) return '';
    return `${WD[now.getDay()]}曜日は${NAME[worst.cal]}が少し難しくなりやすい曜日(過去${worst.n}回のうち${worst.g}回)。${SMALL[worst.cal]}と、楽になりやすいです。`;
  };
  const order = { bad: 0, none: 1, good: 2 };
  items.sort((x, y) => (y.ch ? 1 : 0) - (x.ch ? 1 : 0) || order[x.state] - order[y.state]);
  const s = TITLE[slot] ? slot : (H < 10 ? 'morning' : H < 15 ? 'noon' : H < 20 ? 'evening' : 'night');
  const body = items.slice(0, 3).map(it => {
    let line = pick(T(NAME[it.cal], ACT[it.cal], it.n)[s][it.state]);
    if (it.ch) line += ` 🔥チャレンジ${Math.min(it.ch.total, it.ch.done + 1)}日目・あと${it.ch.left}日`;
    return line;
  }).join('\n');
  let wl = '';
  if (s === 'morning') { try { wl = weekdayLine(); } catch (e) { wl = ''; } }
  return { title: (items.some(i => i.ch) ? '🔥チャレンジ中 ' : '') + TITLE[s], body: wl ? body + '\n💡 ' + wl : body, challenge: items.some(i => i.ch) };
}

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = {}; }
  event.waitUntil(readMirror().then((mirror) => {
    const n = d.title ? d : buildNudge(d.slot, mirror);
    saveLastNudge(n);
    return self.registration.showNotification(n.title, {
      body: n.body || '',
      tag: 'yesno-nudge',
      renotify: !n.quiet,
      silent: !!n.quiet,
      icon: './icon-192.png',
      // status-bar icon: Android uses only the shape (white on transparent)
      badge: n.challenge ? './badge-flame-96.png' : './badge-96.png',
      data: { url: './' }
    });
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});

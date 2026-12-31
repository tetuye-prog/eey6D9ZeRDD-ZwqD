// 端末の同期の確認: node tests/device-sync.test.js <doki/mock.mjs の場所>
// Google側は shogi-taikyoku の doki/mock.mjs(本物のコードを、スプレッドシートのまねの上で動かす代役)を使う
const { chromium } = require('playwright'), cp = require('child_process'), fs = require('fs'), http = require('http'), os = require('os'), path = require('path');
const MOCK = process.argv[2] || '../shogi-taikyoku/doki/mock.mjs', KEY = 'testkey_testkey_testkey_1234', F = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gs-')), 'sheet.json');
let ng = 0; const ok = (c, t, x) => { console.log((c ? 'ok   ' : 'NG   ') + t + (c ? '' : ' ' + JSON.stringify(x))); if (!c) ng++; };
const T = {};
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const start = () => (T.mock = cp.spawn('node', [MOCK, F, KEY, '8791'], { stdio: 'inherit' }));
  let mock = start();
  const web = http.createServer((q, a) => { const f = path.join(process.cwd(), decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); a.end(b || ''); }); }).listen(8790);
  await wait(700);
  const b = await chromium.launch(), errs = [];
  const LINK = `https://x/doki/#u=${encodeURIComponent('http://127.0.0.1:8791/')}&k=${KEY}`;
  const dev = async (seed, extra) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Tokyo', serviceWorkers: 'block' }), p = await c.newPage();
    p.on('pageerror', e => errs.push(e.message)); p.dlg = []; p.answer = LINK;
    p.on('dialog', d => { p.dlg.push(d.type() + ':' + d.message()); d.type() === 'prompt' ? d.accept(p.answer) : d.accept(); });
    await p.clock.install({ time: new Date('2027-01-10T14:00:00+09:00') });
    await p.route(/^https:/, r => r.abort());
    await p.addInitScript(s => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); for (const k in s) localStorage.setItem(k, s[k]); }, { 'yesno:mig-mymind-yesgood': '1', 'yesno:splash-shown': '2027-01-10', ...seed });
    await p.goto('http://127.0.0.1:8790/'); await p.waitForTimeout(600); await p.clock.runFor(4000); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('modalOverlay').classList.remove('active'));
    return p;
  };
  const ls = (p, k) => p.evaluate(k => localStorage.getItem(k), k), J = async (p, k) => JSON.parse(await ls(p, k));
  const edit = (p, k, f, x) => p.evaluate(([k, f, x]) => { const o = JSON.parse(localStorage.getItem(k) || '{}'); (new Function('o', 'x', f))(o, x); localStorage.setItem(k, JSON.stringify(o)); Object.keys(monthCache).forEach(q => delete monthCache[q]); Object.keys(memoCache).forEach(q => delete memoCache[q]); scheduleCloudSync(); clearTimeout(cloudSyncTimer); cloudSyncTimer = null; }, [k, f, x]);
  const sync = p => p.evaluate(() => gsSync(true));
  const B = 'yesno:b:2027-01', D = 'yesno:d:2027-01', M = 'yesno:memo:b:2027-01', CH = 'yesno:challenge:b';
  const seed = {
    [B]: JSON.stringify({ 1: { a: 'no', t: 1 }, 2: { a: 'yes', t: 1 }, 3: { a: 'no', t: 1 }, 9: { a: 'no', t: 1 } }), [D]: JSON.stringify({ 1: { a: 'yes', t: 1 }, 9: { a: 'yes', t: 1 } }), 'yesno:c:2027-01': JSON.stringify({ 9: { a: 'yes', t: 1 } }), 'yesno:2027-01': JSON.stringify({ 9: { a: 'yes', t: 1 } }),
    [M]: JSON.stringify({ 1: { predicted: { text: '', updatedAt: 0 }, confirmed: { text: 'お茶にした', updatedAt: 5 } } }),
    'yesno:anniversaries': JSON.stringify([{ id: 'x1', title: '記念日', date: '2027-01-15', calendars: ['b'], cals: ['b'], label: '記念日', icon: '⭐', updatedAt: 5 }]), 'yesno:total-points': '120', 'yesno:opt-big-popup': '1',
    'yesno:drink-type-count:beer:2027-0': JSON.stringify({ 2: 2 }),
    [CH]: JSON.stringify({ challengeId: 'c1', totalDays: 10, startDate: '2027-01-08', memo: 'm', countedDates: ['2027-01-08'], completedDays: 1 })
  };
  const a = await dev(seed);
  ok(await a.evaluate(() => !document.getElementById('cloudSyncBtn') && !gsBusy && localStorage.getItem('yesno-gs-state') === null), '最初はオフで、何も送らない');
  ok(!fs.existsSync(F), 'Google側に何も届いていない');
  // 設定の画面でオンにする
  const turnOn = async p => { await p.evaluate(() => { showSettings(); const t = document.getElementById('syncFeatureToggle'); t.checked = true; t.dispatchEvent(new Event('change')); }); await p.waitForFunction(() => !gsBusy && localStorage.getItem('yesno-gs-state'), null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(400); };
  await turnOn(a);
  ok(a.dlg.some(x => x.includes('同期できました')), '文字を貼り付けてつながる', a.dlg);
  await a.evaluate(() => document.getElementById('gsStatus').scrollIntoView({ block: 'center' })); await a.screenshot({ path: path.join(os.tmpdir(), 'gs-settings.png') }); ok(!(await a.$('#startupErrorBanner')), '起動エラーの帯なし');
  const sheet = () => fs.readFileSync(F, 'utf8');
  ok(sheet().includes('yesno-cal') && !/お茶|yesno:|記念日/.test(sheet()), '置き場所には暗号化した文字だけ');
  await a.click('#forceSyncBtn'); await a.waitForFunction(() => /Synced/.test(document.getElementById('forceSyncBtn').textContent), null, { timeout: 5000 }).catch(() => {}); ok((await a.textContent('#forceSyncBtn')).includes('Synced') && await a.isVisible('#cloudSyncBtn'), '設定の中のボタンで同期できる');
  await a.evaluate(() => { const t = document.getElementById('syncFeatureToggle'); t.checked = false; t.dispatchEvent(new Event('change')); }); ok(!await a.isVisible('#forceSyncBtn'), 'オフにするとボタンも消える'); await a.evaluate(() => setSyncFeatureEnabled(true));
  await a.evaluate(() => { closeModal(); document.getElementById('settingsBtn').scrollIntoView(); }); await a.waitForTimeout(500); await a.screenshot({ path: path.join(os.tmpdir(), 'gs-bottom.png') });
  const c2 = await dev({}); await turnOn(c2); await c2.evaluate(() => closeModal());
  ok(await ls(c2, B) === await ls(a, B) && await ls(c2, M) === await ls(a, M), '空の端末に全部入る', [await ls(c2, B), await ls(a, B)]);
  ok(await ls(c2, 'yesno:opt-big-popup') === null, '表示の好みは送らない');
  // 別々の日を両方で入れる
  await edit(a, B, "o[4]={a:'no',t:100}"); await edit(c2, B, "o[5]={a:'yes',t:100}"); await edit(c2, D, "o[5]={a:'yes',t:100}"); await edit(a, D, "o[4]={a:'no',t:100}");
  await sync(a); await sync(c2); await sync(a);
  let x = await J(a, B), y = await J(a, D); ok(x[4] && x[5] && y[4] && y[5] && await ls(a, B) !== null && JSON.stringify(await J(c2, D)) !== '{}' && (await J(c2, D))[4], '別々の日の答えは両方残る(Challengeも)', [x, y]);
  // 同じ日：新しいほう。確定は予想より優先
  await edit(a, B, "o[6]={a:'no',t:200};o[7]={a:'yes',p:true,t:900}"); await edit(c2, B, "o[6]={a:'yes',t:300};o[7]={a:'no',t:250}");
  await sync(a); await sync(c2); await sync(a); x = await J(a, B);
  ok(x[6].a === 'yes' && x[7].a === 'no' && !x[7].p, '同じ日は新しいほう、確定は予想より優先', x);
  // 消した答えが戻らない。もう一方が別の日を変えていても
  await edit(a, B, 'delete o[3]'); await edit(c2, B, "o[8]={a:'no',t:400}");
  await sync(a); await sync(c2); await sync(a); x = await J(a, B); y = await J(c2, B);
  ok(!x[3] && !y[3] && x[8] && y[8], '消した答えは戻らず、ほかの日は残る', [x, y]);
  // メモ、お酒の杯数、チャレンジ、記念日
  await edit(a, M, "o[4]={predicted:{text:'',updatedAt:0},confirmed:{text:'炭酸水',updatedAt:50}}"); await edit(c2, M, "o[1].confirmed={text:'',updatedAt:60}");
  await edit(a, 'yesno:drink-type-count:beer:2027-0', 'o[5]=1'); await edit(c2, 'yesno:drink-type-count:beer:2027-0', 'o[2]=3');
  await edit(a, CH, "o.countedDates.push('2027-01-09');o.completedDays=2"); await edit(c2, CH, "o.countedDates.push('2027-01-10');o.completedDays=2");
  await edit(a, 'yesno:anniversaries', "o.push({id:'x2',title:'A',label:'A',date:'2027-01-20',calendars:['b'],cals:['b'],icon:'⭐',updatedAt:70})"); await edit(c2, 'yesno:anniversaries', "o[0].deleted=true;o[0].updatedAt=80");
  await sync(a); await sync(c2); await sync(a);
  x = await J(a, M); ok(x[4].confirmed.text === '炭酸水' && x[1].confirmed.text === '', 'メモは足した分も消した分も合う', x);
  x = await J(a, 'yesno:drink-type-count:beer:2027-0'); ok(x[5] === 1 && x[2] === 3, 'お酒の杯数', x);
  x = await J(a, CH); ok(x.countedDates.length === 3 && x.completedDays === 3, 'チャレンジの日数', x);
  x = await J(a, 'yesno:anniversaries'); ok(x.length === 2 && x.find(e => e.id === 'x1').deleted, '記念日', x);
  const same = async () => { const f = p => p.evaluate(() => gsHash(gsCollect())); return await f(a) === await f(c2); };
  ok(await same(), '最後は2台が同じ'); let n = JSON.parse(sheet()).G.length; await sync(a); await sync(c2); await sync(a); ok(JSON.parse(sheet()).G.length === n, '変わっていなければ送らない');
  // 同時に送る
  await edit(a, B, "o[11]={a:'no',t:500}"); await edit(c2, B, "o[12]={a:'no',t:500}"); const rr = await Promise.all([sync(a), sync(c2)]); await sync(a); await sync(c2);
  x = await J(a, B); y = await J(c2, B); ok(rr.every(r => r.ok) && x[11] && x[12] && y[11] && y[12], '同時に送っても両方残る', [rr, x, y]);
  // 圏外：記録は残り、あとで届く
  mock.kill(); await wait(300); await edit(a, B, "o[13]={a:'no',t:600}"); let r = await sync(a); ok(!r.ok && (await J(a, B))[13], 'つながらなくても端末の記録は残る', r); mock = start(); await wait(700);
  await sync(a); await sync(c2); ok((await J(c2, B))[13], 'つながったら届く');
  // かぎ違い
  const w = await dev({}); w.answer = LINK.replace(KEY, 'wrongwrongwrongwrong1'); await turnOn(w); ok(w.dlg.some(d => d.includes('かぎが違う')) && await ls(w, 'yesno-gs-set') === null, 'かぎが違えばつながない', w.dlg);
  // 別の記録がすでにある端末をつなぐ
  const e = await dev({ [B]: JSON.stringify({ 20: { a: 'no', t: 7 }, 1: { a: 'yes', t: 900 } }), 'yesno:total-points': '30' }); await turnOn(e); x = await J(e, B);
  ok(x[20] && x[4] && x[1].a === 'yes' && Number(await ls(e, 'yesno:total-points')) >= 120, '記録のある端末をつないでも、両方が残る', x);
  // 記録が空になった端末(つなぎ先だけ残った)が、ほかの端末の記録を消さない
  await sync(a); await a.evaluate(() => { Object.keys(localStorage).filter(k => k.startsWith('yesno:')).forEach(k => localStorage.removeItem(k)); }); await sync(a); await sync(c2);
  ok(Object.keys(await J(c2, B)).length > 8 && Object.keys(await J(a, B)).length > 8, '空になった端末が記録を消さない');
  // 画面の操作から：自動で送る。ポップアップ中は書きかえない
  await a.evaluate(() => document.getElementById('modalOverlay').classList.remove('active')); await c2.evaluate(() => document.getElementById('modalOverlay').classList.add('active'));
  await a.evaluate(() => { const o = JSON.parse(localStorage.getItem('yesno:b:2027-01')); o[14] = { a: 'no', t: 700 }; localStorage.setItem('yesno:b:2027-01', JSON.stringify(o)); scheduleCloudSync(); });
  await a.clock.runFor(8500); await a.waitForTimeout(900);
  r = await c2.evaluate(() => gsSync()); ok(r.later && !(await J(c2, B))[14], 'ポップアップ中は待つ', r);
  await c2.evaluate(() => document.getElementById('modalOverlay').classList.remove('active')); await c2.clock.runFor(21000); await c2.waitForTimeout(900); ok((await J(c2, B))[14], '閉じたら受けとり、自動でも届く');
  // ゲームの同期とつないであるブラウザでは、貼り付けなしでつながる
  const g = await dev({ 'doki-set': JSON.stringify({ u: 'http://127.0.0.1:8791/', k: KEY, d: 'PC' }) }); await turnOn(g); ok(!g.dlg.some(d => d.startsWith('prompt')) && (await J(g, B))[14], 'ゲームの同期の設定をそのまま使う', g.dlg);
  // 大きさのめやす(3年分)
  ok(errs.length === 0, '画面のエラーなし', errs);
  const big = await a.evaluate(async () => { const o = {}; for (let i = 0; i < 36; i++) for (const c of ['', 'b:', 'c:', 'd:']) { const m = {}, me = {}; for (let d = 1; d < 31; d++) { m[d] = { a: Math.random() > .4 ? 'yes' : 'no', op: 'no', t: 1.7e12 + Math.floor(Math.random() * 1e11) }; me[d] = { confirmed: { text: '今日はよく歩いた' + Math.random().toString(36).slice(2), updatedAt: 1.7e12 + d } }; } o['yesno:' + c + i] = JSON.stringify(m); o['yesno:memo:' + c + i] = JSON.stringify(me); } const s = await gsSeal({ k: 'x' }, o); return [JSON.stringify(o).length, s.length]; }); console.log('3年分の大きさ 元/送る', big);
  await b.close(); mock.kill(); web.close(); console.log(ng ? `NG ${ng}` : '全部OK'); process.exit(ng ? 1 : 0);
})().catch(e => { console.error(e); if (T.mock) T.mock.kill(); process.exit(1); });

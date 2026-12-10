// (harness from cog-stage1-sim.js) 31h: Cog Hollow Stage 1 rules, run in Node with the real game files (no browser, no server): upgrades Mk I-V and their perks, the dock store,
// smooth turns (no item lost, doubled or jumping), Splitter, Merger, Filter Splitter, Sorter and Picker Arm filters, output sides, chapter 1 quests, old saves.
// Run: node dev-tests/cog-stage4-sim.js
// 31o: Stage 4: contracts (sizes, rewards, time running out, daily, land grant), research (points, order, effects), blueprints (copy, stamp, skip),
// stats, achievements (no tickets), the leaderboard post, chapter 8.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
// a tiny pretend browser: enough for the game's code paths that do not draw
const ctx2d = new Proxy({}, {get:(o, k) => k in o ? o[k] : (typeof k == 'string' ? () => ({addColorStop() {}}) : undefined), set:(o, k, v) => { o[k] = v; return true; }});
const mkEl = () => ({style:{}, dataset:{}, children:[], append(...c) { this.children.push(...c); }, remove() {}, setAttribute() {}, addEventListener() {}, getContext:() => ctx2d, getBoundingClientRect:() => ({left:0, top:0, width:1000, height:700}), clientWidth:1000, clientHeight:700});
const win = {devicePixelRatio:1, performance:{now:() => T*1000}, innerWidth:1000, innerHeight:700, addEventListener() {}, removeEventListener() {}, requestAnimationFrame:() => 0, cancelAnimationFrame() {}};
let T = 1000;
win.document = {createElement:mkEl, body:mkEl(), head:{append:e => { const f = e.src.split('?')[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), C, {filename:f}); setTimeout(e.onload, 0); }}, addEventListener() {}, removeEventListener() {}};
win.window = win; win.setTimeout = setTimeout; win.setInterval = setInterval; win.clearInterval = clearInterval; win.Promise = Promise; win.console = console; win.Math = Math; win.JSON = JSON;
const C = vm.createContext(win);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'cog-hollow.js'), 'utf8'), C, {filename:'cog-hollow.js'});
let saved = null; const api = {cloud:{get:() => saved, set:v => { saved = JSON.parse(JSON.stringify(v)); }}};
(async () => {
  const W = win.WLCog, X = win.WLCogX; W.open(api); await new Promise(r => setTimeout(r, 30));
  const d = W._dbg, G = () => d.G(), k = d.key, run = (s, h = 1/60) => { for (let i = 0; i < s/h; i++) { T += h; d.step(h); } };
  const clear = () => { const dk = Object.values(G().b).find(b => b.t == 'dock'); G().b = {[k(dk.x, dk.y)]:dk}; };



  const Kk = X.K; let posts = []; win.WLCloud = {postScore:(g, row, cap) => { posts.push({g, row, cap}); return Promise.resolve(); }, top:() => Promise.resolve([{u:'ada', s:900}])}; Kk.api.user = () => 'tester';
  const fast = (secs) => { for (let i = 0; i < secs*4; i++) { T += .25; d.step(.25); X.biz(.25); } };
  // ---------- contracts ----------
  { clear(); const g = G(); d.set({coins:1000}); g.made = {gear:5, iron_plate:20}; g.sold = {gear:3}; g.ct = {done:0}; X.ctRefresh(true); const C = g.ct;
    ok('the board has 3 orders and 3 daily orders (kinds repeat when you make only a few), only for things you have made', C.offers.length == 3 && C.daily.length == 3 && [...C.offers, ...C.daily].every(o => ['gear', 'iron_plate'].includes(o.k)), C.offers.map(o => o.k + ':' + o.n));
    const o = C.offers.find(q => q.k == 'gear') || C.offers[0]; ok('an order pays about 2.5x what the things sell for, plus research points', o.pay == Math.round(o.n*W.IT[o.k].v*2.5) && o.rp >= 1, o);
    ok('taking it makes it the one contract (a second is refused)', X.ctTake(o.id) == '' && !!C.active && /one at a time/.test(X.ctTake(C.daily[0].id)));
    const c0 = g.coins, r0 = g.rp || 0; g.sold[o.k] = (g.sold[o.k] || 0) + o.n - 1; X.biz(1.1); ok('one short: not done yet', !!C.active && X.ctProgress().got == o.n - 1);
    g.sold[o.k]++; X.biz(1.1); ok('delivered: coins and research points paid, contract done', !C.active && g.coins == c0 + o.pay && g.rp == r0 + o.rp && C.done == 1, {coins:g.coins - c0, rp:g.rp});
    X.ctTake(C.offers[0].id); C.active.until = Date.now() - 1; const c1 = g.coins; X.biz(1.1); ok('running out of time ends it and costs nothing', !C.active && g.coins == c1);
    const dly = C.daily[0]; X.ctTake(dly.id); g.sold[dly.k] = (g.sold[dly.k] || 0) + dly.n; X.biz(1.1); ok('a daily order pays 4x more and can be done once a day', C.dailyN == 1 && /Done today/.test(X.ctTake(dly.id)), C.dDone);
    C.done = 10; g.plots = ['home']; X.ctRefresh(); ok('after 10 contracts a LAND GRANT offers free land', C.grant && C.grant.plot == 'east', C.grant && C.grant.plot);
    X.ctTake(C.grant.id); g.sold[C.active.k] = (g.sold[C.active.k] || 0) + C.active.n; X.biz(1.1); ok('finishing it gives you East Ridge free', g.plots.includes('east') && !C.grant, g.plots); g.plots = ['home']; }
  // ---------- research ----------
  { const g = G(); g.rsd = []; g.rp = 2; ok('research needs points', /Needs 3/.test(X.research('oil'))); g.rp = 50; ok('and comes in order (Quick Hands needs Oiled Belts)', /Oiled Belts first/.test(X.research('hands')));
    clear(); d.set({coins:1e6}); d.place('belt', 4, 2, 0); const b = g.b[k(4, 2)], s0 = X.beltSp(b); X.research('oil'); ok('Oiled Belts: belts 15% faster', Math.abs(X.beltSp(b)/s0 - 1.15) < 1e-9 && g.rp == 47);
    X.research('deep'); X.research('turbine'); X.research('bots'); d.place('boiler', 10, 6, 0); g.b[k(10, 6)].inb = {coal:3, water:3}; run(1); ok('Steam Turbines: a Boiler makes 45', g.pw.s == (g.pwBase || 60) + 45, g.pw);
    d.place('smelt', 6, 6, 0); const sm = g.b[k(6, 6)]; sm.wr = 1.5; sm.inb.iron_ore = 6; for (let i = 0; i < 22*4; i++) { T += .25; sm.inb.iron_ore = 6; sm.out.length = 0; d.step(.25); } ok('Repair Bots: a worn machine fixes itself after 20 s', sm.wr < .1, sm.wr);
    X.research('master'); d.place('press', 8, 6, 0); const pr = g.b[k(8, 6)]; pr.mk = 5; ok('Master Craft: machines can go to Mk VI', X.canUp(pr) && X.maxMk(pr) == 6);
    g.rp = 100; X.research('blue'); X.research('hands'); X.research('longtun'); X.research('hyper'); const eb = g.b[k(4, 2)]; eb.mk = 3; ok('Hyper Belts: an Express Belt can go to Hyper (3x)', X.canUp(eb) && X.maxMk(eb) == 4);
    clear(); d.place('tunnel', 2, 2, 0); d.place('tunnel', 10, 2, 0); ok('Long Tunnels: two tunnels 8 apart pair up', !!X.tunnelPair(g.b[k(2, 2)])); }
  { const g = G(); g.earned = 100; g.rpBase = 100; const r0 = g.rp; g.earned = 100 + 12000; X.biz(1.1); ok('1 research point for every 5,000 coins earned (counted from the update on)', g.rp == r0 + 2 && g.rpBase == 10100, {rp:g.rp - r0}); }
  // ---------- blueprints ----------
  { clear(); const g = G(); d.set({coins:1e6}); g.rsd = (g.rsd || []).filter(q => q != 'blue'); X.bpTool('copy'); ok('blueprints wait for the Blueprint Table research', X.K.tool != 'copy'); g.rsd.push('blue');
    d.place('belt', 4, 2, 0); d.place('filt', 5, 2, 0); g.b[k(5, 2)].f = ['gear']; d.place('smelt', 6, 2, 0); g.b[k(6, 2)].rc = 1; g.b[k(6, 2)].mk = 4; d.place('belt', 5, 1, 3);
    ok('copy a box: 4 buildings with their settings (not their Mk)', X.bpCopy(4, 1, 6, 2) == 4 && g.bp.w == 3 && g.bp.h == 2 && g.bp.cells.find(c => c.t == 'filt').f[0] == 'gear');
    const c0 = g.coins, r = X.bpStamp(10, 6); const s = g.b[k(12, 7)], f = g.b[k(11, 7)];
    ok('stamping builds all 4 at the new place with the same way, filters and recipe, at Mk I, for their normal price', r.made == 4 && r.skip == 0 && s.t == 'smelt' && s.rc == 1 && !s.mk && f.f[0] == 'gear' && c0 - g.coins == 1 + 40 + 40 + 1, {r, cost:c0 - g.coins});
    d.place('press', 4, 8, 0); const r2 = X.bpStamp(3, 7); ok('blocked tiles are skipped (and said)', r2.skip >= 1 && r2.made >= 1, r2); ok('stamping counts', g.bpStamps >= 1); }
  // ---------- stats, achievements, board ----------
  { clear(); const g = G(); d.set({coins:1e6}); d.place('gath', 2, 4, 0); for (let x = 3; x <= 19; x++) d.place('belt', x, 4, x < 19 ? 0 : 1); d.place('belt', 19, 5, 1); d.place('belt', 19, 6, 0); fast(70); const R = X.rates();
    ok('stats: iron ore sold each minute is counted', R.iron_ore && R.iron_ore.sold > 20, R.iron_ore);
    g.ach = {}; g.ct.done = 1; X.biz(1.1); ok('achievements unlock inside Cog Hollow (First Order) and give no tickets', !!g.ach.c1 && !('tickets' in g));
    posts = []; g.bestRate = 0; g.posted = 0; T += 31; X.biz(1.1); await new Promise(r => setTimeout(r, 5)); ok('the leaderboard gets the best coins a minute, on the "cog" board, with the player\'s name', posts.length == 1 && posts[0].g == 'cog' && posts[0].row.u == 'tester' && posts[0].row.s == g.bestRate && g.bestRate > 0, posts); }
  // ---------- chapter 8 ----------
  { const g = G(); g.goal = 8; g.q = X.Q.findIndex(q => q.c == 8); const q0 = g.q; g.ct.done = 1; X.quest.tick(g, .1); ok('chapter 8 (Big Business) starts with a contract and moves on once one is done', g.q == q0 + 1 && /BIG BUSINESS/.test(X.quest.line(g)), X.quest.line(g).slice(0, 50)); }
  // ---------- drawing and cards ----------
  { let err = null; try { X.openContracts(); X.cardClose(); X.openResearch(); X.cardClose(); X.openStats(); X.cardClose(); X.openBoard(); X.cardClose(); Kk.tool = 'paste'; X.toolDraw('paste', [12, 8]); Kk.tool = 'copy'; X.toolDown('copy', [2, 2]); X.toolMove('copy', [4, 4]); X.toolDraw('copy', [4, 4]); X.toolUp('copy'); Kk.tool = 'belt'; } catch (e) { err = e.stack; }
    ok('the Contracts, Research, Stats and Board cards and the Copy / Paste drawing work with no error', !err, err); }
  W.close(); ok('saved: contracts, research, achievements, the blueprint', saved && saved.ct && saved.rsd && saved.ach && saved.bp);
})();

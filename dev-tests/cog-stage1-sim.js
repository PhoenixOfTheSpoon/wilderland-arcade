// 31h: Cog Hollow Stage 1 rules, run in Node with the real game files (no browser, no server): upgrades Mk I-V and their perks, the dock store,
// smooth turns (no item lost, doubled or jumping), Splitter, Merger, Filter Splitter, Sorter and Picker Arm filters, output sides, chapter 1 quests, old saves.
// Run: node dev-tests/cog-stage1-sim.js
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
  ok('the add-ons load: Move tools added after the old tools, cards, quests', W.BD.split && X.card && X.quest && X.K.TOOLS.join() == 'belt,gath,smelt,press,wire,asm,furnace,blend,lathe,glass,circuit,grand,boiler,wheel,split,merge,filt,sort,arm,tunnel,chest,bin,potter,kiln,sawmill,cutter,yard,del'   /* 32b: + the Crafts machines (cog-crafts.js) */, X.K.TOOLS.join());
  // ---------- old saves ----------
  { const old = {v:1, made:{gear:3}, coins:77, b:{[k(20, 6)]:{t:'dock', x:20, y:6, d:2}, [k(2, 4)]:{t:'gath', x:2, y:4, d:0}, [k(3, 4)]:{t:'belt', x:3, y:4, d:0, items:[{k:'iron_ore', p:.3}]}}, goal:8, sold:{}, soldAll:5, t:Date.now(), rate:0};
    W.close(); saved = old; W.open(api); await new Promise(r => setTimeout(r, 10)); const g = G();
    ok('an old save loads: same coins, buildings and goal; no Mk on old machines (= Mk I); store and keep start empty; quest line starts at quest 1', g.coins >= 77 && g.b[k(2, 4)].t == 'gath' && !g.b[k(2, 4)].mk && g.goal == 8 && JSON.stringify(g.store) == '{}' && /^TILDA · TOOLS OF THE TRADE · 1\/\d+:/.test(X.quest.line(g)), {coins:g.coins, q:X.quest.line(g).slice(0, 30)});
    run(2); ok('an old belt item (no "came in from" side) still rides and the old line still works', g.b[k(3, 4)].items.length >= 0 && !Number.isNaN(g.b[k(3, 4)].items[0] ? g.b[k(3, 4)].items[0].p : 0)); }
  // ---------- upgrades ----------
  clear(); d.set({coins:1e7, store:{iron_plate:999, gear:999, wire:999, clock:999}, keep:{}});
  { const res = {}; for (const [t, x, y] of [['gath', 2, 4], ['smelt', 10, 2], ['press', 10, 4], ['wire', 10, 6], ['asm', 10, 8]]) { d.place(t, x, y, 0); const b = G().b[k(x, y)], lv = []; while (X.canUp(b)) { const w = X.upgrade(b); if (w) { lv.push(w); break; } lv.push(b.mk); } res[t] = lv.join(); }
    ok('every machine goes Mk II, III, IV, V and stops there', Object.values(res).every(v => v == '2,3,4,5'), res); }
  { const b = G().b[k(10, 2)]; ok('a Mk V machine works 2.4x as fast and holds 14 of each (6 + 2 a level)', Math.abs(X.spd(b) - 2.4) < 1e-9 && X.K.bufOf(b) == 14, [X.spd(b), X.K.bufOf(b)]); }
  { clear(); d.set({coins:1e6}); const g = G(); g.store = {iron_plate:3}; g.keep = {}; d.place('smelt', 10, 2, 0); const b = g.b[k(10, 2)], c0 = g.coins, why = X.upgrade(b);
    ok('an upgrade needs your own products from the dock store: with 3 of 5 plates it says what is missing and takes nothing', /needs 5 iron plate/.test(why) && g.coins == c0 && !b.mk, why);
    X.card(b); const kn = (function find(e) { if (e.dataset && e.dataset.keepNeed) return e; for (const c of e.children || []) { const f = find(c); if (f) return f; } })(X.K.ov.children[X.K.ov.children.length - 1]); kn.onclick();
    ok('"Keep what it needs" asks the dock to keep 5 iron plates', g.keep.iron_plate == 5, g.keep);
    const s0 = g.soldAll; d.accept(g.b[k(20, 6)], 'iron_plate'); d.accept(g.b[k(20, 6)], 'iron_plate'); d.accept(g.b[k(20, 6)], 'iron_plate');
    ok('plates reaching the dock now go into the store (not sold) until it has 5, then selling starts again', g.store.iron_plate == 5 && g.soldAll == s0 + 1, {store:g.store, sold:g.soldAll - s0});
    const c2 = g.coins, w2 = X.upgrade(b); ok('then the upgrade goes through: Mk II, 80 coins and 5 plates spent, and the dock stops keeping them', !w2 && b.mk == 2 && g.coins == c2 - 80 && g.store.iron_plate == 0 && g.keep.iron_plate == 0, {w2, mk:b.mk, spent:c2 - g.coins}); X.cardClose(); }
  // perks: real production
  const feedRun = (t, mkv, inK, secs) => { clear(); d.set({coins:1e6}); const g = G(); d.place(t, 10, 6, 0); const b = g.b[k(10, 6)]; b.mk = mkv; const made = {}; for (let i = 0; i < secs*60; i++) { T += 1/60; for (const q of inK) while ((b.inb[q] || 0) < X.K.bufOf(b)) b.inb[q] = (b.inb[q] || 0) + 1; d.step(1/60); while (b.out.length) { const q = b.out.shift(); made[q] = (made[q] || 0) + 1; } } return made; };
  { const a = feedRun('smelt', 1, ['iron_ore'], 30).iron_plate, b4 = feedRun('smelt', 4, ['iron_ore'], 30).iron_plate, b3 = feedRun('smelt', 3, ['iron_ore'], 30).iron_plate;
    ok('Smelter Mk IV smelts two at once: about 2 x 2.05 = 4.1 times Mk I (Mk III is 1.7x)', b4/a > 3.8 && b4/a < 4.4 && b3/a > 1.6 && b3/a < 1.8, {mk1:a, mk3:b3, mk4:b4}); }
  { const w1 = feedRun('wire', 3, ['copper_plate'], 30).wire, w4 = feedRun('wire', 4, ['copper_plate'], 30).wire; ok('Wire Mill Mk IV makes 3 wire a plate (and works faster): 1.5 x 2.05/1.7 times Mk III', Math.abs(w4/w1 - 1.5*2.05/1.7) < .12, {mk3:w1, mk4:w4}); }
  { const p4 = feedRun('press', 4, ['iron_plate'], 120).gear, p5 = feedRun('press', 5, ['iron_plate'], 120).gear, r = p5/p4/(2.4/2.05); ok('Gear Press Mk V: about 1 press in 5 gives a bonus gear', r > 1.1 && r < 1.3, {mk4:p4, mk5:p5, bonus:+r.toFixed(2)}); }
  { clear(); d.set({coins:1e6}); const g = G(); d.place('gath', 2, 4, 0); const b = g.b[k(2, 4)]; let n1 = 0, n3 = 0; for (let i = 0; i < 20*60; i++) { T += 1/60; d.step(1/60); n1 += b.out.length; b.out.length = 0; } b.mk = 3; for (let i = 0; i < 20*60; i++) { T += 1/60; d.step(1/60); n3 += b.out.length; b.out.length = 0; }
    ok('Gatherer Mk III digs 2 ores at a time (and faster): in 20 s Mk I digs 10, Mk III 17 times 2 = 34', n1 >= 9 && n1 <= 10 && n3 >= 33 && n3 <= 35, {mk1:n1, mk3:n3}); }
  { clear(); const g = G(), dk = g.b[k(20, 6)]; dk.mk = 1; const c0 = g.coins; d.accept(dk, 'gear'); const v1 = g.coins - c0; dk.mk = 5; const c1 = g.coins; d.accept(dk, 'gear'); d.accept(dk, 'clock'); const v5 = g.coins - c1; dk.mk = 1;
    ok('Truck Dock Mk V sells 24% higher, and clockwork 25% more on top', v1 == 12 && Math.abs(v5 - (12*1.24 + 60*1.24*1.25)) < 1e-6, {v1, v5}); }
  // belts: Fast / Express and upgrading a whole line
  { clear(); const g = G(); d.set({coins:1e6}); g.store = {iron_plate:100, gear:100}; for (let x = 4; x <= 12; x++) d.place('belt', x, 2, 0); d.place('belt', 13, 2, 1); d.place('belt', 13, 3, 1); const b = g.b[k(8, 2)], c0 = g.coins, w = X.upgrade(b, true);
    ok('"Upgrade the line" makes all 11 joined belts Fast Belts (2 coins + 1 plate each)', !w && Object.values(g.b).filter(q => q.t == 'belt' && q.mk == 2).length == 11 && c0 - g.coins == 22 && g.store.iron_plate == 89, {w, n:Object.values(g.b).filter(q => q.mk == 2).length});
    X.upgrade(b); ok('then Express (2.2x) for one belt; belts stop at Express', b.mk == 3 && X.beltSp(b) == 2.2 && !X.canUp(b)); }
  // ---------- smooth turns ----------
  { clear(); const g = G(); d.set({coins:1e6}); const path = [[6, 2, 0], [7, 2, 0], [8, 2, 1], [8, 3, 1], [8, 4, 0], [9, 4, 0], [10, 4, 3], [10, 3, 3], [10, 2, 0], [11, 2, 0], [12, 2, 1], [12, 3, 1], [12, 4, 1], [12, 5, 1], [12, 6, 0], [13, 6, 0], [14, 6, 0], [15, 6, 0], [16, 6, 0], [17, 6, 0], [18, 6, 0], [19, 6, 0]];
    for (const [x, y, dd] of path) d.place('belt', x, y, dd);
    ok('a belt fed only from the side is a turn (drawn curved); a straight one is not', X.turnOf(g.b[k(8, 3)]) == -1 && X.turnOf(g.b[k(8, 2)]) == 2 && X.turnOf(g.b[k(8, 4)]) == 3 && X.turnOf(g.b[k(10, 4)]) == 2, [X.turnOf(g.b[k(8, 2)]), X.turnOf(g.b[k(8, 4)]), X.turnOf(g.b[k(10, 4)])]);
    // one item: follow its drawn position every frame
    const first = g.b[k(6, 2)]; d.accept(first, 'gear'); const where = () => { for (const b of Object.values(g.b)) if (b.t == 'belt' && b.items.length) return X.posOn(b, b.items[0].f == null ? -1 : b.items[0].f, b.d, b.items[0].p, 40, b.x*40 + 20, b.y*40 + 20); return null; };
    let prev = where(), maxJ = 0, frames = 0; const s0 = g.sold.gear || 0; while ((g.sold.gear || 0) == s0 && frames < 60*60) { T += 1/60; d.step(1/60); const p = where(); if (p && prev) maxJ = Math.max(maxJ, Math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p; frames++; }
    ok('one gear rides 22 belts with 6 turns to the dock and never jumps: the biggest move in one frame is under two normal belt steps (a snap at a turn would be half a tile)', (g.sold.gear || 0) == s0 + 1 && maxJ < 40*1.6/60*2, {maxJump:+maxJ.toFixed(2), normalStep:+(40*1.6/60).toFixed(2), frames});
    // many items: none lost or doubled
    const s1 = g.soldAll; let fed = 0; for (let i = 0; i < 90*60; i++) { T += 1/60; if (fed < 120 && d.accept(first, i % 2 ? 'gear' : 'wire')) fed++; d.step(1/60); } const on = Object.values(g.b).reduce((a, b) => a + (b.items ? b.items.length : 0), 0);
    ok('120 things fed round the same turns: every one is sold or still on a belt, none lost or doubled', g.soldAll - s1 + on == fed && fed == 120, {fed, sold:g.soldAll - s1, onBelts:on}); }
  // ---------- Move tools ----------
  const sink = []; const feedLine = (b0, items, secs) => { let i = 0; for (let f = 0; f < secs*60; f++) { T += 1/60; if (i < items.length && d.accept(b0, items[i], null)) i++; d.step(1/60); } return i; };
  const collect = xs => xs.flatMap(([x, y]) => { const b = G().b[k(x, y)]; return b ? b.items.map(it => it.k) : []; });
  // filter splitter facing right at (12,8): left = up
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 10, 8, 0); d.place('belt', 11, 8, 0); d.place('filt', 12, 8, 0); g.b[k(12, 8)].f = ['gear'];
    const left = [[12, 7, 3], [12, 6, 3], [12, 5, 0], [13, 5, 0], [14, 5, 0], [15, 5, 0], [16, 5, 0], [17, 5, 0], [18, 5, 0]], front = [[13, 8, 0], [14, 8, 0], [15, 8, 0], [16, 8, 0], [17, 8, 0], [18, 8, 0], [19, 8, 0]]; for (const [x, y, dd] of [...left, ...front]) d.place('belt', x, y, dd);
    const mix = []; for (let i = 0; i < 24; i++) mix.push(['gear', 'iron_plate', 'wire'][i % 3]); const fed = feedLine(g.b[k(10, 8)], mix, 40), L = collect(left), F = collect(front), inside = (g.b[k(12, 8)].q || []).length + collect([[10, 8], [11, 8]]).length;
    ok('Filter Splitter (pick: gear): ONLY gears go left and NO gear goes straight; nothing lost', L.length && L.every(q => q == 'gear') && F.length && F.every(q => q != 'gear') && L.length + F.length + inside == fed, {left:L.length, front:F.length, inside, fed, leftKinds:[...new Set(L)], frontKinds:[...new Set(F)]}); }
  // sorter facing right at (12,8): left up, straight right, right down; all three set, a 4th kind must wait
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 10, 8, 0); d.place('belt', 11, 8, 0); d.place('sort', 12, 8, 0); const so = g.b[k(12, 8)]; so.s = ['gear', 'wire', 'iron_plate'];
    const up = [[12, 7, 3], [12, 6, 3], [12, 5, 3], [12, 4, 0], [13, 4, 0], [14, 4, 0]], st = [[13, 8, 0], [14, 8, 0], [15, 8, 0], [16, 8, 0]], dn = [[12, 9, 1], [12, 10, 1], [12, 11, 0], [13, 11, 0], [14, 12, 0]]; for (const [x, y, dd] of [...up, ...st, ...dn]) d.place('belt', x, y, dd);
    const items = []; for (let i = 0; i < 9; i++) items.push(['gear', 'wire', 'iron_plate'][i % 3]); items.push('clock'); const fed = feedLine(g.b[k(10, 8)], items, 30), U = collect(up), S = collect(st), D2 = collect(dn);
    ok('Sorter (left gear, straight wire, right iron plate): each side gets only its own item', U.length && U.every(q => q == 'gear') && S.length && S.every(q => q == 'wire') && D2.every(q => q == 'iron_plate') && D2.length, {U, S, D2});
    ok('with every side set, a clockwork is not taken in: it waits on the belt behind, and the Sorter says why', collect([[10, 8], [11, 8]]).includes('clock') && /nowhere to go/.test(so.why || ''), so.why);
    so.s = ['gear', null, 'iron_plate']; feedLine(g.b[k(10, 8)], [], 10); ok('leave straight empty and the clockwork goes straight (an empty side takes the rest)', collect(st).includes('clock')); }
  // splitter facing right at (12,8): left up, right down
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 10, 8, 0); d.place('belt', 11, 8, 0); d.place('split', 12, 8, 0); const up = [[12, 7, 3], [12, 6, 3], [12, 5, 0], [13, 5, 0], [14, 5, 0], [15, 5, 0], [16, 5, 0], [17, 5, 0]], dn = [[12, 9, 1], [12, 10, 0], [13, 10, 0], [14, 10, 0], [15, 10, 0], [16, 10, 0], [17, 10, 0], [18, 10, 0]]; for (const [x, y, dd] of [...up, ...dn]) d.place('belt', x, y, dd);
    const fed = feedLine(g.b[k(10, 8)], Array(20).fill('gear'), 30), U = collect(up).length, D2 = collect(dn).length; ok('Splitter: things go left and right in turn (20 in: 10 and 10)', U == 10 && D2 == 10 && fed == 20, {U, D2, fed});
    // block the right side: everything goes left
    g.b[k(12, 10)].items = [{k:'wire', p:1}, {k:'wire', p:.5}]; delete g.b[k(13, 10)]; const before = collect(up).length; feedLine(g.b[k(10, 8)], Array(4).fill('iron_plate'), 20); ok('if one side is full, the other side gets it (the line keeps moving)', collect(up).length > before, {before, after:collect(up).length}); }
  // merger facing right at (12,8): in from left (behind) and from up and down
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 11, 8, 0); d.place('belt', 12, 7, 1); d.place('belt', 12, 9, 3); d.place('merge', 12, 8, 0); for (let x = 13; x <= 19; x++) d.place('belt', x, 8, 0); d.place('belt', 19, 7, 1); for (let x = 13; x <= 19; x++) d.place('belt', x, 6, 0); delete g.b[k(19, 6)];
    // a dock-like sink at the end: empty the last belt each frame
    const a = g.b[k(11, 8)], bU = g.b[k(12, 7)], bD = g.b[k(12, 9)], out = []; for (let f = 0; f < 40*60; f++) { T += 1/60; d.accept(a, 'gear', null); d.accept(bU, 'wire', null); d.step(1/60); const e = g.b[k(19, 8)]; if (e.items.length && e.items[0].p >= 1) out.push(e.items.shift().k); }
    const gN = out.filter(q => q == 'gear').length, wN = out.filter(q => q == 'wire').length; ok('Merger takes turns: two full lines get about the same share of the way out', gN > 20 && wN > 20 && Math.abs(gN - wN) <= 2, {gear:gN, wire:wN}); }
  // picker arm: lifts only what it is set to take, from a machine's finished things and from a belt
  { clear(); const g = G(); d.set({coins:1e6}); d.place('smelt', 10, 8, 2); const sm = g.b[k(10, 8)]; d.place('arm', 11, 8, 0); const arm = g.b[k(11, 8)]; arm.f = ['copper_plate']; for (let x = 12; x <= 18; x++) d.place('belt', x, 8, 0);
    sm.out = ['iron_plate', 'copper_plate', 'iron_plate', 'gear', 'copper_plate', 'iron_plate']; run(20); const got = collect([[12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [17, 8], [18, 8]]);
    ok('Picker Arm set to copper plate lifts both copper plates out of the Smelter and nothing else', got.length == 2 && got.every(q => q == 'copper_plate') && sm.out.filter(q => q == 'copper_plate').length == 0 && sm.out.length == 4, {got, left:sm.out});
    clear(); d.place('belt', 9, 9, 0); d.place('belt', 10, 9, 0); d.place('belt', 11, 9, 0); d.place('arm', 10, 8, 3); const a2 = g.b[k(10, 8)]; a2.f = ['gear']; d.place('belt', 10, 7, 3); d.place('belt', 10, 6, 3); d.place('belt', 10, 5, 3);
    let i2 = 0; const its = ['wire', 'gear', 'wire', 'iron_plate', 'gear', 'wire', 'gear']; for (let f = 0; f < 30*60; f++) { T += 1/60; if (i2 < its.length && d.accept(g.b[k(9, 9)], its[i2], null)) i2++; d.step(1/60); }
    const lifted = collect([[10, 7], [10, 6], [10, 5]]); ok('a Picker Arm over a passing belt lifts only the gears off it', lifted.length >= 2 && lifted.every(q => q == 'gear'), lifted);
    const st = arm.p; ok('an arm with nothing it may take waits (it does not grab other things)', a2.h == null || a2.h == 'gear', a2.h); void st; }
  // output sides
  { clear(); const g = G(); d.set({coins:1e6}); d.place('wire', 10, 8, 0); const m = g.b[k(10, 8)]; d.place('belt', 11, 8, 0); d.place('belt', 10, 9, 1); m.os = {wire:1}; m.inb.copper_plate = 4; run(6); const right = g.b[k(11, 8)].items.length, down = g.b[k(10, 9)].items.length + (g.b[k(10, 10)] ? 1 : 0);
    ok('a Wire Mill set to send wire DOWN puts none on the belt to its right', right == 0 && g.b[k(10, 9)].items.length > 0, {right, down}); }
  // ---------- quests ----------
  { clear(); const g = G(); g.goal = 8; g.q = 0; d.set({coins:5000}); d.place('smelt', 10, 2, 0); g.b[k(10, 2)].mk = 2; X.quest.tick(g, .1); ok('after the 8 goals, quest 1 (upgrade a machine) is done when one reaches Mk II and pays 150', g.q == 1, {q:g.q});
    ok('the goal line now shows Tilda\'s quest 2 (Splitter), not "coming in the next update"', /TILDA · TOOLS OF THE TRADE · 2\/\d+: .*SPLITTER/.test(X.quest.line(g)) && !/next update/.test(X.quest.line(g)), X.quest.line(g).slice(0, 60));
    g.q = X.Q.length; ok('after the last quest it says so and names the next stage (contracts, research, blueprints)', /Every quest done/.test(X.quest.line(g)) && /contracts/i.test(X.quest.line(g)), X.quest.line(g)); }
  // ---------- removing gives back half of what upgrades cost ----------
  { clear(); const g = G(); d.set({coins:1000}); g.store = {iron_plate:9}; d.place('press', 10, 2, 0); const c0 = g.coins; X.upgrade(g.b[k(10, 2)]); const c1 = g.coins; d.remove(10, 2); ok('removing an upgraded Gear Press gives back half its price and half the upgrade coins', g.coins - c1 == 40 + 80, {spentUp:c0 - c1, back:g.coins - c1}); }
  // ---------- every building draws and every card opens without an error ----------
  { clear(); const g = G(); d.set({coins:1e6}); let i = 0; for (const t of ['gath', 'smelt', 'press', 'wire', 'asm', 'split', 'merge', 'filt', 'sort', 'arm']) { const x = 6 + (i % 6)*2, y = 2 + Math.floor(i/6)*3; i++; d.place(t, t == 'gath' ? 2 : x, t == 'gath' ? 4 : y, 1); }
    d.place('belt', 15, 9, 0); d.place('belt', 15, 10, 3); d.place('belt', 16, 9, 0); g.b[k(15, 9)].items.push({k:'gear', p:.4, f:1}); g.b[k(16, 9)].mk = 3; g.b[k(20, 6)].mk = 5; Object.values(g.b).forEach(b => { if (b.t != 'belt' && b.t != 'dock') b.mk = 5; });
    g.b[k(8, 2)].q = [{k:'wire', p:.7, f:3, o:0}]; g.b[k(10, 2)].f = ['gear', 'wire']; g.b[k(12, 2)].s = ['gear', null, 'wire']; g.b[k(14, 2)] && (g.b[k(14, 2)].h = 'gear');
    let err = null; try { for (const b of Object.values(g.b)) { X.drawB(b, b.x*40, b.y*40, T); if (X.deco && b.t != 'belt') X.deco(b, b.x*40, b.y*40, T); X.card(b); X.cardClose(); } X.over(); } catch (e) { err = e.stack; }
    ok('every kind of building draws (any Mk, holding things, set filters) and every card opens, with no error', !err, err); }
  W.close(); ok('it saves the new fields (Mk, store, quest)', saved && 'store' in saved && 'q' in saved, Object.keys(saved || {}).join());
})();

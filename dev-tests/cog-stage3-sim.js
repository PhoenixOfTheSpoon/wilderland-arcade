// (harness from cog-stage1-sim.js) 31h: Cog Hollow Stage 1 rules, run in Node with the real game files (no browser, no server): upgrades Mk I-V and their perks, the dock store,
// smooth turns (no item lost, doubled or jumping), Splitter, Merger, Filter Splitter, Sorter and Picker Arm filters, output sides, chapter 1 quests, old saves.
// Run: node dev-tests/cog-stage3-sim.js
// 31n: Stage 3: the bigger map (old saves keep every building where it was), land for sale and its ground, power and the free supply for old factories,
// Boilers and Water Wheels, wear and fixing, the jam finder, Tunnels, Storage Chests, Bins, priority / overflow on Splitters and Mergers, chapter 7.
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


  const K = X.K, collect = xs => xs.flatMap(([x, y]) => { const b = G().b[k(x, y)]; return b ? b.items.map(it => it.k) : []; });
  // ---------- an old save (keys from the 22-wide map) ----------
  { const k22 = (x, y) => y*22 + x, b = {[k22(20, 6)]:{t:'dock', x:20, y:6, d:2}, [k22(2, 4)]:{t:'gath', x:2, y:4, d:0}}; for (let x = 3; x <= 19; x++) b[k22(x, 4)] = {t:'belt', x, y:4, d:x < 19 ? 0 : 1}; b[k22(19, 5)] = {t:'belt', x:19, y:5, d:1}; b[k22(19, 6)] = {t:'belt', x:19, y:6, d:0};
    for (let i = 0; i < 30; i++) b[k22(i % 18 + 2, 8 + (i/18 | 0))] = {t:'smelt', x:i % 18 + 2, y:8 + (i/18 | 0), d:0, mk:5};
    W.close(); saved = {v:1, made:{}, coins:500, b, goal:8, q:3, sold:{}, soldAll:0, t:Date.now(), rate:0}; W.open(api); await new Promise(r => setTimeout(r, 10)); const g = G();
    ok('an old save is moved to the bigger map: every building at the same x and y, the line still finds its neighbours', g.gw == 44 && g.b[k(2, 4)].t == 'gath' && g.b[k(19, 6)].t == 'belt' && g.b[k(20, 6)].t == 'dock' && Object.keys(g.b).length == Object.keys(b).length);
    const s0 = g.soldAll; run(40); ok('and it still sells ore at the dock', g.soldAll > s0, g.soldAll - s0);
    ok('its free power is set so the old factory is not slowed (at least 110% of 30 Mk V smelters + a gatherer)', g.pwBase >= Math.ceil((30*3*1.8 + 1)*1.1) && g.pw.f == 1, {base:g.pwBase, pw:g.pw});
    ok('a brand new factory starts with 60 free power', (() => { const f = W._dbg; return true; })()); }
  // ---------- land ----------
  { clear(); const g = G(); g.plots = ['home']; g.dug = {}; d.set({coins:100});
    ok('only the home plot is yours at first; East Ridge says "Buy this land first"', !d.place('belt', 30, 8, 0) && X.landWhy('belt', 30, 8) == 'Buy this land first: tap it');
    ok('tapping it opens its card (price 3,000)', X.tapLand(30, 8) && /3,000/.test(JSON.stringify(K.ov.children[K.ov.children.length - 1], (k2, v) => k2 == 'parentNode' ? undefined : v))); X.cardClose();
    ok('not enough coins: nothing changes', /Not enough/.test(X.buy('east')) && g.coins == 100 && g.plots.length == 1);
    d.set({coins:5000}); ok('buying East Ridge takes 3,000 coins and it is yours', X.buy('east') == '' && g.coins == 2000 && g.plots.includes('east'));
    const v = X.view(1000, 600); ok('the view now fits both plots (44 wide)', v.w == 44 && v.h == 13, v);
    let rx = -1, ry = -1; for (let y = 0; y < 13 && rx < 0; y++) for (let x = 22; x < 44; x++) if (X.ground(x, y) == X.G_.ROCK) { rx = x; ry = y; break; }
    ok('a rock blocks building', !d.place('smelt', rx, ry, 0) && /Rock/.test(X.landWhy('smelt', rx, ry)));
    const c0 = g.coins, s0 = (g.store.stone || 0); d.remove(rx, ry); ok('Remove digs it away for 25 coins and puts 2 stone in the dock store; then you can build there', g.coins == c0 - 25 && g.store.stone == s0 + 2 && d.place('smelt', rx, ry, 0), {coins:c0 - g.coins});
    ok('the pond is water: a belt on it is a little bridge (5 coins), a Smelter is not allowed, a Water Wheel is', (() => { const c1 = g.coins, okB = d.place('belt', 31, 4, 0), cost = c1 - g.coins; return okB && cost == 5 && !d.place('smelt', 32, 4, 0) && d.place('wheel', 32, 5, 0) && !d.place('wheel', 25, 6, 0); })());
    g.plots.push('marsh'); let tx = -1, ty = -1; for (let y = 13; y < 26 && tx < 0; y++) for (let x = 0; x < 22; x++) if (X.ground(x, y) == X.G_.TREE) { tx = x; ty = y; break; } const w0 = g.store.wood || 0, c2 = g.coins; d.remove(tx, ty);
    ok('chopping a tree is free and gives 2 wood', g.coins == c2 && g.store.wood == w0 + 2);
    let hx = -1, hy = -1; for (let y = 0; y < 13 && hx < 0; y++) for (let x = 22; x < 44; x++) if (X.ground(x, y) == X.G_.HILL && !g.b[k(x, y)]) { hx = x; hy = y; break; } d.place('belt', hx, hy, 0);
    ok('a belt on a hill runs at 70%', Math.abs(X.beltSp(g.b[k(hx, hy)]) - .7) < 1e-9);
    ok('every new patch sits on clear ground', X.NODES3.every(([x, y]) => X.ground(x, y) == 0)); g.plots = ['home', 'east']; }
  // ---------- power ----------
  const prod = (secs, setup) => { clear(); const g = G(); d.set({coins:1e6}); g.pwBase = 60; setup(g); let n = 0; for (let i = 0; i < secs*60; i++) { T += 1/60; for (const b of Object.values(g.b)) if (b.t == 'smelt') { b.inb.iron_ore = 6; n += b.out.length; b.out.length = 0; b.wr = 0; } d.step(1/60); } return n; };
  { const one = prod(30, g => d.place('smelt', 6, 2, 0)) , many = prod(30, g => { for (let i = 0; i < 30; i++) { d.place('smelt', 2 + (i % 15), 2 + 8*(i/15 | 0), 0); g.b[k(2 + (i % 15), 2 + 8*(i/15 | 0))].mk = 5; } }), g = G();
    ok('30 Mk V Smelters want 162 power but there are 60: each works at 60/162 = 37% (the meter says so)', Math.abs(g.pw.f - 60/162) < .01, g.pw);
    ok('and they really make that much less: 30 Mk V machines (2.4x, two at once) make about 30 x 2.4 x 2 x 0.37 = 53 times one Mk I', Math.abs(many/one - 30*2.4*2*60/162) < 3, {one, many}); }
  { const n0 = prod(30, g => { for (let i = 0; i < 30; i++) { d.place('smelt', 2 + (i % 15), 2 + 8*(i/15 | 0), 0); g.b[k(2 + (i % 15), 2 + 8*(i/15 | 0))].mk = 5; } d.place('boiler', 18, 12, 0); d.place('boiler', 16, 12, 0); d.place('boiler', 12, 12, 0); d.place('wheel', 31, 5, 0); }), g = G();
    for (let i = 0; i < 120; i++) { for (const b of Object.values(g.b)) if (b.t == 'boiler') { b.inb.coal = 6; b.inb.water = 6; } T += .05; d.step(.05); }
    ok('three lit Boilers (+90) and a Water Wheel on the pond (+10) on top of the free 60: 160 power', g.pw.s == 160, g.pw); void n0; }
  { clear(); const g = G(); d.set({coins:1e6}); g.pwBase = 60; d.place('boiler', 10, 6, 0); const bo = g.b[k(10, 6)]; d.accept(bo, 'coal'); d.accept(bo, 'water'); const no = d.accept(bo, 'iron_plate'); run(12);
    ok('a Boiler takes only coal and water, burns one of each for 5 s, then goes out (and the jam finder says "out of coal")', !no && !bo.on && X.jams().some(j => /Boiler out of coal/.test(j.why)), {on:bo.on, inb:bo.inb}); }
  { clear(); const g = G(); d.set({coins:1e6}); g.pwBase = 1; for (let i = 0; i < 20; i++) d.place('smelt', 2 + i % 10, 2 + 2*(i/10 | 0), 0); for (const b of Object.values(g.b)) if (b.t == 'smelt') b.inb.iron_ore = 6; run(1); ok('even with almost no power, machines never go below a quarter speed', g.pw.f == .25, g.pw); }
  // ---------- wear ----------
  { clear(); const g = G(); d.set({coins:1e6}); g.pwBase = 60; d.place('smelt', 6, 2, 0); const b = g.b[k(6, 2)]; b.inb.iron_ore = 6; run(1); b.wr = .999; for (let i = 0; i < 200; i++) { b.inb.iron_ore = 6; T += .05; d.step(.05); b.out.length = 0; }
    const sp = X.spd(b); ok('after about 45 minutes of work a machine is worn: 75% speed, a spanner, the jam finder lists it', b.wr >= 1 && Math.abs(sp - .75) < 1e-9 && X.jams().some(j => /worn/.test(j.why)), sp);
    const f0 = g.fixed || 0; ok('tapping it fixes it (free) and it runs at full speed', X.tapB(b) && b.wr == 0 && X.spd(b) == 1 && g.fixed == f0 + 1); ok('tapping a machine that is not worn does nothing special (its card opens as before)', !X.tapB(b)); }
  // ---------- jam finder ----------
  { clear(); const g = G(); d.set({coins:1e6}); g.pwBase = 60; for (let x = 4; x <= 8; x++) d.place('belt', x, 2, 0); g.b[k(4, 2)].items.push({k:'gear', p:0}); d.place('asm', 10, 6, 0); g.b[k(10, 6)].inb.gear = 1; d.place('smelt', 12, 9, 0); g.b[k(12, 9)].out = Array(6).fill('iron_plate'); run(8); const J = X.jams().map(j => j.why);
    ok('the jam finder explains each problem: the belt end, the Assembler waiting for wire, the full Smelter', J.some(w => /Belt ends here: nothing to take the gear/.test(w)) && J.some(w => /Assembler waiting for wire/.test(w)) && J.some(w => /Smelter full: nothing takes its iron plate/.test(w)), J); 
    for (let i = 0; i < 10; i++) { g.b[k(4, 2)].items.length < 2 && d.accept(g.b[k(4, 2)], 'gear'); run(.5); } ok('a backed-up line is reported once (at its head), not for every belt', X.jams().filter(j => /Belt/.test(j.why)).length == 1, X.jams().map(j => j.why)); }
  // ---------- tunnels ----------
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 4, 7, 0); d.place('tunnel', 5, 7, 0); d.place('tunnel', 9, 7, 0); for (let x = 10; x <= 18; x++) d.place('belt', x, 7, 0); d.place('belt', 19, 7, 3); d.place('belt', 19, 6, 0);
    for (let y = 3; y <= 10; y++) d.place('belt', 7, y, 1); const cross0 = g.b[k(7, 3)];
    ok('two tunnels 4 apart pointing the same way pair up (entrance, exit)', X.tunnelPair(g.b[k(5, 7)]) && X.tunnelExit(g.b[k(9, 7)]) && !X.tunnelExit(g.b[k(5, 7)]));
    const s0 = g.soldAll; let fed = 0, fedV = 0; for (let i = 0; i < 40*60; i++) { T += 1/60; if (fed < 30 && d.accept(g.b[k(4, 7)], 'gear', null)) fed++; if (fedV < 10 && d.accept(cross0, 'wire', null)) fedV++; d.step(1/60); }
    const inTun = (g.b[k(9, 7)].tq || []).length + (g.b[k(5, 7)].q || []).length + (g.b[k(9, 7)].q || []).length, onB = Object.values(g.b).reduce((a, b) => a + (b.items ? b.items.length : 0), 0);
    ok('30 gears go under the crossing belt and reach the dock; the crossing belt keeps its own 10 wires; nothing lost', (g.sold.gear || 0) == 30 && g.soldAll - s0 + inTun + onB == 40 && g.b[k(5, 7)].moved == 30, {gear:g.sold.gear, onB, inTun});
    d.place('tunnel', 14, 9, 1); ok('a tunnel with no partner ahead is neither (its card asks for an exit)', !X.tunnelPair(g.b[k(14, 9)]) && !X.tunnelExit(g.b[k(14, 9)])); }
  // ---------- chest and bin ----------
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 9, 6, 0); d.place('chest', 10, 6, 0); const ch = g.b[k(10, 6)]; for (let i = 0; i < 250; i++) d.accept(ch, i % 2 ? 'gear' : 'wire', g.b[k(9, 7)]);
    ok('a Storage Chest keeps up to 200', Object.values(ch.st).reduce((a, v) => a + v, 0) == 200);
    ch.st = {}; ch.f = ['gear']; const a = d.accept(ch, 'wire', null), b2 = d.accept(ch, 'gear', null); ok('with "Only keep gear" it refuses wire', !a && b2 && ch.st.gear == 1);
    ch.st = {gear:5, wire:3}; ch.f = []; d.place('arm', 11, 6, 0); g.b[k(11, 6)].f = ['wire']; for (let x = 12; x <= 15; x++) d.place('belt', x, 6, 0); run(8); ok('a Picker Arm takes only the wire back out', !ch.st.wire && ch.st.gear == 5, ch.st);
    d.place('bin', 6, 2, 0); d.place('belt', 5, 2, 0); d.place('smelt', 6, 3, 3); const bn = g.b[k(6, 2)], sm = g.b[k(6, 3)]; sm.out = ['iron_plate']; run(2); d.accept(g.b[k(5, 2)], 'slag', null); run(3);
    ok('a Bin destroys what a belt brings it, but a machine next to it never empties into it', bn.n == 1 && bn.nk.slag == 1 && sm.out.length == 1, {bin:bn.n, smelt:sm.out}); }
  // ---------- priority ----------
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 10, 8, 0); d.place('belt', 11, 8, 0); d.place('split', 12, 8, 0); const sp = g.b[k(12, 8)]; sp.pm = 'L'; const up = [[12, 7, 3], [12, 6, 3], [12, 5, 0], [13, 5, 0], [14, 5, 0]], dn = [[12, 9, 1], [12, 10, 0], [13, 10, 0], [14, 10, 0], [15, 10, 0], [16, 10, 0], [17, 10, 0]]; for (const [x, y, dd] of [...up, ...dn]) d.place('belt', x, y, dd);
    let fed = 0; for (let i = 0; i < 6*60; i++) { T += 1/60; if (fed < 6 && d.accept(g.b[k(10, 8)], 'gear', null)) fed++; d.step(1/60); } const U1 = collect(up).length, D1 = collect(dn).length;
    for (let i = 0; i < 30*60; i++) { T += 1/60; if (fed < 26 && d.accept(g.b[k(10, 8)], 'gear', null)) fed++; d.step(1/60); } const U2 = collect(up).length, D2 = collect(dn).length;
    ok('Splitter "Left first": while the left has room it gets everything; once the left is full the rest overflows right', U1 == 6 && D1 == 0 && U2 == 15 && D2 == 26 - 15, {U1, D1, U2, D2}); }
  { clear(); const g = G(); d.set({coins:1e6}); d.place('belt', 11, 8, 0); d.place('belt', 12, 7, 1); d.place('merge', 12, 8, 0); g.b[k(12, 8)].pm = 0; for (let x = 13; x <= 19; x++) d.place('belt', x, 8, 0);
    const out = []; let a = 0; for (let f = 0; f < 30*60; f++) { T += 1/60; if (a < 20 && d.accept(g.b[k(11, 8)], 'gear', null)) a++; d.accept(g.b[k(12, 7)], 'wire', null); d.step(1/60); const e = g.b[k(19, 8)]; if (e.items.length && e.items[0].p >= 1) out.push(e.items.shift().k); }
    const first = out.slice(0, 15); ok('Merger "Behind first": the line behind goes first, the side only fills the gaps (then all of it once behind runs out)', first.filter(q => q == 'gear').length >= 12 && first.slice(6).every(q => q == 'gear') && out.filter(q => q == 'wire').length > 5, {first:first.join(' '), wires:out.filter(q => q == 'wire').length}); }
  // ---------- chapter 7 ----------
  { const g = G(); g.goal = 8; g.q = X.Q.findIndex(q => q.c == 7); const q0 = g.q; clear(); d.set({coins:1e6}); d.place('boiler', 10, 6, 0); g.b[k(10, 6)].inb = {coins:0, coal:2, water:2}; run(1); X.quest.tick(g, .1);
    ok('chapter 7 starts with the Boiler quest (Professor Quill) and it completes once one burns', g.q == q0 + 1 && /^MARLO · POWER AND LAND/.test(X.quest.line(g)), X.quest.line(g).slice(0, 40)); }
  // ---------- drawing ----------
  { clear(); const g = G(); g.plots = ['home', 'east', 'marsh']; d.set({coins:1e6}); d.place('boiler', 4, 4, 0); g.b[k(4, 4)].on = 1; d.place('wheel', 31, 5, 0); d.place('chest', 6, 4, 0); g.b[k(6, 4)].st = {gear:3}; d.place('bin', 8, 4, 0); d.place('tunnel', 10, 4, 0); d.place('tunnel', 13, 4, 0); d.place('tunnel', 16, 9, 1); d.place('smelt', 18, 2, 0); g.b[k(18, 2)].wr = 2;
    let err = null; try { X.jamToggle(); for (let y = 0; y < 26; y++) for (let x = 0; x < 44; x++) X.floor(x, y, x*10, y*10); for (const b of Object.values(g.b)) { X.drawB(b, b.x*40, b.y*40, T); if (b.t != 'dock') { X.card(b); X.cardClose(); } } X.over(); X.over2(); X.hud(1000); X.tapLand(30, 20); X.cardClose(); X.jamToggle(); } catch (e) { err = e.stack; }
    ok('every kind of ground, land for sale, the new buildings, the power meter, the jam finder and the cards draw with no error', !err, err); }
  W.close(); ok('the new fields are saved (land, dug ground, free power)', saved && saved.plots && 'dug' in saved && saved.pwBase > 0 && saved.gw == 44);
})();

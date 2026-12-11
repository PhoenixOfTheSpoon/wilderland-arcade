// (harness from cog-stage1-sim.js) 31h: Cog Hollow Stage 1 rules, run in Node with the real game files (no browser, no server): upgrades Mk I-V and their perks, the dock store,
// smooth turns (no item lost, doubled or jumping), Splitter, Merger, Filter Splitter, Sorter and Picker Arm filters, output sides, chapter 1 quests, old saves.
// Run: node dev-tests/cog-stage2-sim.js
// 31m: Stage 2: the 34 things, recipes, chains, prices, patches, Factory machines unlocking with the quests, recipe choice, chapters 2-6.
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

  const IT = W.IT, BD = W.BD, RAW = ['iron_ore', 'copper_ore', 'coal', 'tin_ore', 'silver_ore', 'sand', 'wood', 'stone', 'water', 'oil'], END = ['clock', 'pocket_watch', 'music_box', 'telescope', 'steam_engine', 'automaton'];
  const recs = Object.entries(BD).filter(([t, b]) => b.rec).flatMap(([t, b]) => b.rec.map(r => ({t, ...r})));
  ok('34 things in all (44 with the 32b crafts), each with a name, a price and a colour', Object.keys(IT).length == 44 && Object.values(IT).every(i => i.n && i.v > 0 && /^#/.test(i.c)), Object.keys(IT).length);
  ok('every recipe uses and makes only known things, with 1 to 3 kinds going in (up to 5 for a whole building in the Builder\'s Yard, 32b)', recs.every(r => Object.keys(r.in).concat(Object.keys(r.out)).every(k => IT[k]) && Object.keys(r.in).length >= 1 && Object.keys(r.in).length <= (Object.keys(r.out).some(q => IT[q].v >= 100 && X.IT2 && X.IT2[q]) ? 5 : 3)), recs.length);
  const madeBy = k => recs.filter(r => r.out[k]), usedBy = k => recs.filter(r => r.in[k]);
  ok('everything that is not dug up is made by some machine', Object.keys(IT).filter(k => !RAW.includes(k) && k != 'clay').every(k => madeBy(k).length), Object.keys(IT).filter(k => !RAW.includes(k) && k != 'clay' && !madeBy(k).length));   /* 32b: clay is dug (cog-crafts.js) */
  ok('everything except the big inventions and slag is needed by some recipe (no dead ends)', Object.keys(IT).filter(k => !END.includes(k) && k != 'slag' && !['cottage', 'well', 'house', 'clock_tower'].includes(k)).every(k => usedBy(k).length), Object.keys(IT).filter(k => !END.includes(k) && k != 'slag' && !['cottage', 'well', 'house', 'clock_tower'].includes(k) && !usedBy(k).length));   /* 32b: the four buildings are end products too */
  ok('every raw thing has a patch on the map to dig', RAW.every(k => W.NODES.some(n => n[2] == k)), RAW.filter(k => !W.NODES.some(n => n[2] == k)));
  const depth = (k, seen = new Set()) => { if (RAW.includes(k)) return 1; if (seen.has(k)) return 99; seen.add(k); return 1 + Math.min(...madeBy(k).map(r => Math.max(...Object.keys(r.in).map(q => depth(q, new Set(seen)))))); };
  ok('the longest chain is 6 steps (the automaton), the clockwork is still 4', depth('automaton') == 6 && depth('clock') == 4, {automaton:depth('automaton'), clock:depth('clock'), engine:depth('steam_engine')});
  const val = o => Object.entries(o).reduce((a, [k, n]) => a + IT[k].v*n, 0);
  ok('every recipe is worth doing: what comes out sells for more than what goes in', recs.every(r => val(r.out) > val(r.in)), recs.filter(r => val(r.out) <= val(r.in)).map(r => r.t + ':' + Object.keys(r.out)));
  ok('old patches are all still where they were (new ones only added)', [[2, 3], [2, 4], [3, 9], [7, 11], [8, 11], [12, 1], [5, 6], [14, 11]].every(([x, y], i) => W.NODES[i][0] == x && W.NODES[i][1] == y) && new Set(W.NODES.map(n => n[0] + ',' + n[1])).size == W.NODES.length);
  // locked until their quest
  { const g = G(); g.goal = 3; g.q = 0; d.set({coins:1e6}); ok('before its quest the Furnace cannot be built (and says it comes with a quest)', !d.place('furnace', 10, 2, 0) && /comes with a quest/.test(X.locked('furnace')));
    g.goal = 8; g.q = 10; ok('at chapter 2 (quest 11) the Furnace is unlocked, the Blender is not yet', !X.locked('furnace') && !!X.locked('blend') && d.place('furnace', 10, 2, 0)); delete g.b[k(10, 2)];
    const order = ['furnace', 'blend', 'lathe', 'glass', 'circuit', 'grand'].map(t => BD[t].unl); ok('each Factory machine unlocks at the quest that introduces it (and in that order)', order.every((u, i) => !i || u > order[i - 1]) && ['furnace', 'blend', 'lathe', 'glass', 'circuit', 'grand'].every(t => new RegExp(BD[t].n.toUpperCase()).test(X.Q[BD[t].unl].t)), order); }
  // production
  const feedRun = (t, mkv, inK, secs, rc) => { clear(); d.set({coins:1e6}); const g = G(); g.goal = 8; g.q = 99; d.place(t, 10, 6, 0); const b = g.b[k(10, 6)]; b.mk = mkv; if (rc != null) b.rc = rc; const made = {}; for (let i = 0; i < secs*60; i++) { T += 1/60; for (const q of inK) while ((b.inb[q] || 0) < X.K.bufOf(b)) b.inb[q] = (b.inb[q] || 0) + 1; d.step(1/60); while (b.out.length) { const q = b.out.shift(); made[q] = (made[q] || 0) + 1; } } return made; };
  { const m = feedRun('furnace', 1, ['iron_plate', 'coal'], 30); ok('a Furnace burns coal and turns 2 iron plates into steel, with one slag each time', m.steel >= 9 && m.slag == m.steel, m); }
  { const m = feedRun('furnace', 4, ['iron_plate', 'coal'], 30); ok('Furnace Mk IV makes no slag (and 2.05x as much steel)', m.steel >= 20 && !m.slag, m); }
  { const m = feedRun('furnace', 1, ['stone', 'water'], 20, 1); ok('picking BRICK on the Furnace: stone and water make 2 bricks', m.brick >= 14 && !m.steel, m); }
  { const m = feedRun('grand', 1, ['steam_engine', 'circuit', 'grease'], 30, 4); ok('the Grand Assembler builds an automaton from a steam engine, 2 circuits and 2 grease', m.automaton >= 2, m); }
  { clear(); d.set({coins:1e6}); const g = G(); g.goal = 8; g.q = 99; d.place('lathe', 10, 6, 0); const b = g.b[k(10, 6)]; b.rc = 1; const took = d.accept(b, 'iron_plate', null); ok('a Lathe set to SPRING does not keep iron plates (they go straight through, so the line never jams)', took && !(b.inb.iron_plate) && b.out.includes('iron_plate'), {inb:b.inb, out:b.out});
    delete b.rc; b.out = []; d.accept(b, 'iron_plate', null); ok('set back to Any recipe it takes the plate in for bolts', b.inb.iron_plate == 1); }
  { clear(); d.set({coins:1e6}); const g = G(); d.place('gath', 16, 1, 1); const b = g.b[k(16, 1)]; run(5); ok('a Gatherer on the new tin patch digs tin ore', b.out.includes('tin_ore'), b.out); }
  { clear(); d.set({coins:1e6}); const g = G(); d.place('smelt', 10, 6, 0); const b = g.b[k(10, 6)]; b.inb.silver_ore = 3; b.inb.tin_ore = 3; run(10); const got = b.out.join(); ok('the old Smelter also smelts tin and silver now', /tin_plate/.test(got) && /silver_bar/.test(got), got); }
  // quests: the whole line in order, each machine arriving with its quest
  { clear(); const g = G(); g.goal = 8; g.q = 10; g.made = {}; g.sold = {}; const seen = []; for (let i = 0; i < 40 && (g.q || 0) < 26; i++) { const q = X.Q[g.q]; seen.push(g.q);
      g.made.steel = 99; g.sold.slag = 99; g.made.brick = 99; g.sold.steel = 99; g.b[k(9, 9)] = {t:'furnace', x:9, y:9, d:0, mk:2, items:[], inb:{}, out:[], p:0}; for (const kk of ['bronze', 'silver_bar', 'grease', 'bolt', 'spring', 'pipe', 'plank', 'glass', 'lens', 'circuit']) g.made[kk] = 99; g.sold.circuit = 99; X.quest.tick(g, .1); }
    ok('chapters 2 to 5 complete one quest at a time, in order', g.q == 26 && seen.join() == '10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25', seen.join());
    ok('the goal line shows Professor Quill and the Grand Assembler for quest 27', /^PROFESSOR QUILL · GRAND DESIGNS · 27\/\d+: The GRAND ASSEMBLER/.test(X.quest.line(g)), X.quest.line(g).slice(0, 70)); }
  // icons and machines draw
  { clear(); const g = G(); g.goal = 8; g.q = 99; d.set({coins:1e6}); let i = 0, err = null; for (const t of ['furnace', 'blend', 'lathe', 'glass', 'circuit', 'grand']) { d.place(t, 6 + 2*i, 6, 0); g.b[k(6 + 2*i, 6)].cur = 0; i++; }
    try { for (const q of Object.keys(IT)) X.K.item(q, 50, 50, 8); for (const b of Object.values(g.b)) { X.drawB(b, b.x*40, b.y*40, T); if (b.t != 'dock') { X.machArt(b, b.x*40 + 20, b.y*40 + 20, true, T); X.card(b); X.cardClose(); } } } catch (e) { err = e.stack; }
    ok('all 34 icons draw, the six new machines draw, and their cards (with the recipe picker) open, no errors', !err, err); }
  W.close(); ok('a save with the new things in it is kept', saved && saved.b && Object.values(saved.b).some(b => b.t == 'grand'));
})();

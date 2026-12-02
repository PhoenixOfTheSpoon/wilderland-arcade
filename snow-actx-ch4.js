// Wilderland Arcade · Snow Kingdom · ACT X · CHAPTER 4 "The Cooking Contest of the Century" (snow-actx-ch4.js) — A.snowActXCh4(api)
// Load BEFORE snow-actx.js. Chapter 3 done → Bau Bau at the Great Cauldron → ch 4. Nell the Baker builds the biggest kitchen ever built at Camp Cocoa
// (tile 44.5, 86.2). THE CONTEST is a panel game (taps or clicks; nothing in it can hurt you; Dumpling's fullness does not drop while a panel is open):
//  - a HEAT is 8 orders. Each order names a dish; tap its 3 ingredients (any order) out of 6 before the order's clock runs out.
//    A wrong ingredient spoils the dish. The clock starts at 11 s and gets shorter with every order and every heat (never under 4 s).
//  - every dish cooked puts 6% of the target on the bar; a LEGENDARY dish 18%. Legendary recipes are found on three recipe notes in the world
//    (Pinecrest, Emberford, the Silent Tundra); once found, that dish can come up as an order.
//  - after each heat the JUDGES score it: Guild Master Quilla scores by dishes, Lord Emperor Bau Bau always says 7, Royal Guard Mau Mau gives everything
//    10 out of 10. Oswald (Nell's cat) knocks something off the table.
// Bar full → "Still need a hundred times more." → target ×100 → ch 4 done: title 'Chef of the Century', +3500 Frost Crystals.
// Save: W.um.ax2.c4 {heat, dishes, best, rec:{0..2}}.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {}, TAU = Math.PI*2;
const ING = ['Snow berries', 'Ice cabbage', 'Frost potato', 'Ice fish', 'Flour', 'Cocoa'];
const DISH = [['Berry Tart', [0, 4, 5]], ['Cabbage Rolls', [1, 2, 4]], ['Fish Chowder', [3, 2, 1]], ['Fisherman’s Pie', [3, 2, 4]], ['Winter Hash', [2, 1, 0]]];
const LEG = [['Glacier-Glazed Fish', [3, 0, 5], 'Pinned to the notice board in Pinecrest, in very old handwriting: “GLACIER-GLAZED FISH. One ice fish. Snow berries, crushed. Cocoa, more than seems right. Serve to someone you are trying to impress.”'],
  ['Old Pip’s Expedition Stew', [3, 1, 0], 'Tucked under a stone in Emberford, on the back of a torn map: “EXPEDITION STEW. Whatever fish you caught, whatever cabbage is left, the berries you were saving. It got five of us across the Shelf. — P.”'],
  ['Nell’s Thousand-Layer Pie', [1, 4, 5], 'Weighted down with a pebble in the Silent Tundra, flour still on it: “THOUSAND-LAYER PIE. Cabbage, flour, cocoa. Fold it until your arms give out, then fold it once more. Do not let Oswald sit on it. — Nell”']];
const ORDERS = 8, KIT = [44.5, 86.2], SHARE = .06, LSHARE = .18;
A.snowActXCh4 = api => { const {S, big, jump, P, X} = api; const x = () => X();
  const C4 = () => { const s = S(); s.c4 = s.c4 || {heat:0, dishes:0, best:0, rec:{}}; s.c4.rec = s.c4.rec || {}; return s.c4; };
  const on = () => S().ch == 4, drive = () => on() && S().s == 1; let G = null, rng = 12345; const pc = {};
  const rnd = () => { rng = (rng*1103515245 + 12345) >>> 0; return rng/4294967296; };
  const good = (tx, ty) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!x().C.open(tx + a, ty + b)) return false; return true; };
  const spot = (tx, ty) => { const k = tx + ',' + ty; if (pc[k]) return pc[k]; const TS = x().TS; for (let r = 0; r <= 14; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) != r) continue; if (good(tx + a, ty + b)) return pc[k] = {x:(tx + a + .5)*TS, y:(ty + b + .5)*TS}; } return pc[k] = {x:(tx + .5)*TS, y:(ty + .5)*TS}; };
  const noteAt = i => { const V = (A.snowExp && A.snowExp.VIL) || {pinev:{x:35, y:172}, emberford:{x:175, y:172}}; if (i == 0) return spot(V.pinev.x - 2, V.pinev.y - 8); if (i == 1) return spot(V.emberford.x + 2, V.emberford.y - 8); const m = x().C.FR.MARKS.find(q => q.id == 'f_tundra0'); return m ? spot(m.x + 2, m.y + 13) : null; };
  const pool = () => [...DISH.map(d => [d[0], d[1], 0]), ...LEG.filter((d, i) => C4().rec[i]).map(d => [d[0], d[1], 1])];
  const limit = (n, heat) => Math.max(4, 11 - n*.9 - heat);
  const next = () => { if (!G) return; if (G.n >= ORDERS) { end(); return; } const pl = pool(), d = pl[Math.floor(rnd()*pl.length)]; G.dish = d; G.got = []; G.t = limit(G.n, G.heat); G.max = G.t; };
  const startHeat = () => { rng = (Date.now() ^ (C4().heat*7919)) >>> 0; G = {heat:C4().heat, n:0, made:0, leg:0, got:[], msg:'Ready? The first order is up.'}; next(); openGame(); };
  const made = () => { const s = S(), leg = G.dish[2]; G.made++; if (leg) G.leg++; C4().dishes++; s.fed = Math.min(s.target, s.fed + s.target*(leg ? LSHARE : SHARE)); s.sat = Math.min(100, s.sat + 4); A.sfx && A.sfx('coin'); G.msg = (leg ? 'LEGENDARY! ' : '') + G.dish[0] + ' is out!'; G.n++; next(); };
  const miss = why => { A.sfx && A.sfx('bad'); G.msg = G.dish[0] + (why == 'time' ? ': too slow, it went cold.' : ': wrong ingredient, it is spoiled.'); G.n++; next(); };
  const tap = i => { if (!G || !G.dish || G.exp || G.got.includes(i)) return; if (!G.dish[1].includes(i)) { miss('wrong'); return; } G.got.push(i); if (G.got.length >= 3) made(); };
  const end = () => { const g = G; G = null; x().C.closePanel(); const c = C4(); c.heat++; c.best = Math.max(c.best | 0, g.made); const q = Math.round(g.made/ORDERS*10), s = S(); x().C.save();
    x().scene([[...['Nell the Baker', 'kid:Nell'], 'Spoons DOWN! Heat ' + c.heat + ' is over: ' + g.made + ' of ' + ORDERS + ' dishes out' + (g.leg ? ', ' + g.leg + ' of them legendary' : '') + '. Judges!', ''],
      [...x().QUILLA, q + ' out of 10. I counted the plates. I always count the plates.', ''],
      [...x().BAU, '7.' + (c.heat > 1 ? ' It is always 7. A ruler must be consistent.' : ''), ''],
      [...['Royal Guard Mau Mau', 'mau'], '10 out of 10. I have not tasted it yet. I do not need to. 10 out of 10.', ''],
      [...x().NAR, 'Oswald, who is Nell’s cat and nobody’s judge, walks down the judges’ table and pushes a ladle off the end of it, slowly, watching it fall. ' + big(s.fed) + ' / ' + big(s.target) + ' on the bar.', '']],
      () => { if (S().fed >= S().target*.95) full(); }, P(KIT)); };
  const openGame = () => { if (G) G.last = 0; x().C.openPanel(() => { if (!G) return {title:'Nell’s Great Kitchen', sub:'The heat is over.', rows:[]};
    { const now = (typeof performance != 'undefined' ? performance.now() : Date.now()); if (G.last) G.t -= Math.min(.1, Math.max(0, (now - G.last)/1000)); G.last = now; if (G.t <= 0 && !G.exp) { G.exp = 1; setTimeout(() => { if (G && G.exp) { G.exp = 0; miss('time'); } }, 0); } }   /* the order clock runs on real time, and only while this panel is being drawn: close it and the heat waits */
    const d = G.dish, left = Math.max(0, G.t);
    return {title:'Nell’s Great Kitchen · heat ' + (G.heat + 1) + ' · order ' + Math.min(ORDERS, G.n + 1) + ' of ' + ORDERS, sub:G.msg + '  Dishes out: ' + G.made + '.',
      rows:[{e:d[2] ? '◆' : '▶', n:'ORDER: ' + d[0] + (d[2] ? ' (legendary)' : ''), d:'Needs: ' + d[1].map(i => ING[i] + (G.got.includes(i) ? ' (in)' : '')).join(' + ') + '   ·   ' + left.toFixed(1) + ' s  ' + '|'.repeat(Math.ceil(left/G.max*20))},
        ...ING.map((n, i) => ({e:G.got.includes(i) ? '■' : '□', n, d:'', btn:G.got.includes(i) ? '' : 'Add', ok:!G.got.includes(i), fn:() => tap(i)}))]}; }); };
  const intro = () => x().scene([
    [...x().BAU, 'We do not need MORE food. We have tried more. We need food so good that he stops to enjoy it. Nell?', ''],
    [...['Nell the Baker', 'kid:Nell'], 'I want forty ovens, every pot in the castle, and nobody in my way. And I want my cat let in. He is not negotiable.', ''],
    [...['Royal Guard Mau Mau', 'mau'], 'I volunteer as a judge. I have trained for this my entire life.', ''],
    [...x().NAR, 'CHAPTER 4: “The Cooking Contest of the Century”. Nell’s Great Kitchen is going up west of the fire. Cook in heats of 8 orders: tap the 3 right ingredients before the clock runs out. Legendary recipes are written on notes out in the world.', '']],
    () => { const s = S(); s.ch = 4; s.s = 1; s.sat = Math.max(s.sat, 70); C4(); x().C.save(); x().C.say('Act X: ' + goal(), 4); }, P([47.5, 88.6]));
  const full = () => x().scene([
    [...x().NAR, 'They carry it all out to him on the castle doors, because there is no tray big enough. Dumpling eats slowly. He closes both eyes. For one whole second the kingdom thinks it has won.', ''],
    [...['Dumpling', 'dump'], '…Delicious.', ''], [...['Dumpling', 'dump'], 'Still need a hundred times more.', ''],
    [...['Nell the Baker', 'kid:Nell'], 'He said delicious. Write that down. Somebody write that down.', ''],
    [...x().NAR, 'CHAPTER 4 is done. New title: Chef of the Century. Chapter 5, Mau Mau’s Secret Stash, arrives in a coming update.', '']],
    () => { const s = S(); jump(100); s.s = 2; s.sat = 100; x().W.titles = x().W.titles || {}; x().W.titles['Chef of the Century'] = 1; x().C.give({frost:3500, xp:3500}); x().C.save(); A.sfx && A.sfx('win'); }, P(KIT));
  const read = i => x().scene([[...x().NAR, LEG[i][2], ''], [...x().NAR, 'LEGENDARY RECIPE learned: ' + LEG[i][0] + ' (' + LEG[i][1].map(k => ING[k]).join(' + ') + '). It can now come up as an order in the contest, and it is worth three dishes.', '']], () => { C4().rec[i] = 1; A.sfx && A.sfx('coin'); x().C.save(); }, noteAt(i));
  const goal = () => { const s = S(); return s.s == 1 ? 'THE COOKING CONTEST: cook in Nell’s Great Kitchen at Camp Cocoa (' + big(s.fed) + ' / ' + big(s.target) + ') · legendary recipes found: ' + Object.keys(C4().rec).length + ' / 3' : ''; };
  const things = L => { if (!drive()) return; const k = P(KIT); L.push({x:k.x, y:k.y + 34, n:G ? '❕ Back to the kitchen' : '❕ Start a heat', f:() => { if (G) openGame(); else startHeat(); }}); for (let i = 0; i < 3; i++) { if (C4().rec[i]) continue; const q = noteAt(i); if (q) L.push({x:q.x, y:q.y + 20, n:'A recipe note', f:() => read(i)}); } };
  const target = () => { if (S().s != 1) return null; const k = P(KIT); return {x:k.x, y:k.y, n:'📜'}; };
  const tick = () => {};
  const dot = (g, px, py, r) => { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); };
  const drawWorld = (g, t) => { if (!drive()) return; const C = x().C, k = P(KIT);
    if (C.onScreen(k.x, k.y, 160)) { g.save(); g.translate(k.x, k.y); g.fillStyle = 'rgba(20,16,12,.18)'; g.beginPath(); g.ellipse(0, 22, 74, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#b06a4a'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2.5; g.beginPath(); g.rect(-66, -18, 132, 40); g.fill(); g.stroke();
      for (let i = 0; i < 4; i++) { g.fillStyle = '#2a2018'; g.beginPath(); g.arc(-48 + i*32, 6, 11, Math.PI, 0); g.lineTo(-37 + i*32, 16); g.lineTo(-59 + i*32, 16); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,170,60,' + (.6 + .3*Math.sin(t*7 + i)) + ')'; dot(g, -48 + i*32, 10, 5); }
      g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(-74, -18); g.lineTo(0, -52); g.lineTo(74, -18); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c0392b'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-60 + i*30, -24 + Math.abs(i - 2)*7 - 14); g.lineTo(-52 + i*30, -18 + Math.abs(i - 2)*7 - 14); g.lineTo(-68 + i*30, -18 + Math.abs(i - 2)*7 - 14); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) dot(g, 40 + Math.sin(t*2 + i)*3, -58 - ((t*16 + i*10) % 28), 5 - ((t*16 + i*10) % 28)/8);
      g.fillStyle = '#8a8a92'; g.beginPath(); g.ellipse(-84, 16, 9, 6, 0, 0, TAU); g.fill(); dot(g, -91, 10, 5); g.beginPath(); g.moveTo(-95, 7); g.lineTo(-93, 2); g.lineTo(-90, 6); g.closePath(); g.fill(); g.strokeStyle = '#8a8a92'; g.lineWidth = 3; g.beginPath(); g.moveTo(-76, 18); g.quadraticCurveTo(-66, 24 + Math.sin(t*2)*3, -68, 12); g.stroke(); g.restore(); }   /* the grey shape at the left end is Oswald */
    for (let i = 0; i < 3; i++) { if (C4().rec[i]) continue; const q = noteAt(i); if (!q || !C.onScreen(q.x, q.y, 60)) continue; g.save(); g.translate(q.x, q.y); g.rotate(-.15); g.fillStyle = '#fbf7ec'; g.strokeStyle = '#3a2a1a'; g.lineWidth = 1.5; g.beginPath(); g.rect(-11, -14, 22, 26); g.fill(); g.stroke(); g.fillStyle = '#3a2a1a'; for (let l = 0; l < 4; l++) g.fillRect(-7, -9 + l*5, 14 - (l % 2)*4, 1.2); g.restore(); g.fillStyle = 'rgba(249,191,1,' + (.5 + .3*Math.sin(t*4 + i)) + ')'; dot(g, q.x, q.y - 26, 4); } };
  return {on, drive, need:() => 400, intro, full, fed:() => {}, goal, potRows:() => [], things, target, tick, drawWorld, live:() => on() && S().s < 2, done:() => on() && S().s >= 2, running:() => !!G,
    startName:'❕ Bau Bau: better food', startGoal:'More food is not working. Bau Bau wants BETTER food: talk to him at the Great Cauldron',
    row:() => { const s = S(); return {e:'▶', n:'ACT X · THE BIG BITE', d:s.s >= 2 ? 'Chapter 4 of 8 done · chapter 5 is still being cooked' : 'Chapter 4 of 8 · “The Cooking Contest of the Century” · heats ' + C4().heat + ' · dishes ' + C4().dishes}; },
    adm:{state:() => ({...C4(), rec:{...C4().rec}, game:G && {n:G.n, made:G.made, leg:G.leg, t:G.t, max:G.max, dish:G.dish && G.dish[0], needs:G.dish && G.dish[1].slice(), got:G.got.slice(), msg:G.msg}}), start:() => { startHeat(); return true; }, tap:i => { tap(i | 0); return G ? G.n : -1; }, time:n => { if (G) G.t = n; return G && G.t; }, limit:(n, h) => limit(n | 0, h | 0), pts:() => ({kit:P(KIT), notes:[0, 1, 2].map(noteAt)}), rec:i => { C4().rec[i | 0] = 1; return Object.keys(C4().rec).length; }, order:i => { if (G) { const pl = pool(); G.dish = pl[(i | 0) % pl.length]; G.got = []; } return G && G.dish[0]; }}}; };
})();

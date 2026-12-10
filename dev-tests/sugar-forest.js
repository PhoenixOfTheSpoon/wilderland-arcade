// 31p: Sugar Siege terrain stage 3, the Lollipop Forest (sugar-forest.js): groves with paths, stumps from tanks (not the Drill, not off-forest),
// saved stumps, seeded 1-in-4 regrowth that never closes the last way or grows under anyone, towers in trees (+25% range, shooting kinds only,
// never chewed), the Lollipop Tree tower (grove floor only, swats and sticks), the canopy, and today's 24 levels unchanged.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), F = window.WLSugar.forest, X = window.WLSugar.X, PL = window.WLSugar.place; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r = await S(`let n = 0; for (let k = 1; k <= 24; k++) { const L2 = d.genLevel(k, 2); if (F.isForest(L2)) n++; } return {n, ltree:!!X.BT.ltree};`);
 ok("today's 24 levels are not forest levels (no grove floor): nothing on them changes", r.n == 0 && r.ltree, r);
 // a forest test field: level 1 with a grove filling the middle
 const mkForest = `d.startLevel(1, 'normal'); const L2 = d.L, GW = d.GW, GH = d.GH, ctx = {set:(x, y, v) => { if (x >= 0 && y >= 0 && x < GW && y < GH) L2.T[y*GW + x] = v; }, at:(x, y) => (x < 0 || y < 0 || x >= GW || y >= GH) ? -1 : L2.T[y*GW + x]};
   const x0 = 10, x1 = GW - 6, y0 = 1, y1 = GH - 2; window.__trees = F.grove(ctx, x0, y0, x1, y1, 4242, {paths:3}); L2._forest = null; d.dirty(); d.update(0);`;
 r = await S(mkForest + `const Fd = d.field(L2, false); return {forest:F.isForest(L2), trees:window.__trees.length, reach:L2.sp.every(s => Fd[s.y*GW + s.x] < 1e8), area:(x1 - x0 + 1)*(y1 - y0 + 1)};`);
 ok('a grove: grove floor and lollipop trees with paths and clearings, and every Broccoli Field still reaches the keep', r.forest && r.trees > r.area*.2 && r.trees < r.area*.5 && r.reach, r);
 r = await S(mkForest + `const g2 = []; const c2 = {set:(x, y, v) => g2.push(v), at:() => 0}; const a = F.grove(c2, 0, 0, 9, 9, 7).length, c3 = {set:() => {}, at:() => 0}, b2 = F.grove(c3, 0, 0, 9, 9, 7).length; return a == b2;`);
 ok('the same seed gives the same grove (levels look the same every time)', r === true, r);
 // stumps
 r = await S(mkForest + `d.startWave(); d.enemies.length = 0; d.spawnQ.forEach(q => q.at = 1e9); const tr = window.__trees[0], i = tr[1]*d.GW + tr[0];
   d.spawnEnemy('avocado', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 1e7; e.x = (tr[0] - .5)*X.TS; e.y = (tr[1] + .5)*X.TS;
   const ns = d.field; let got = null; for (let k = 0; k < 200 && got == null; k++) { d.update(.05); if (d.L.T[i] != 4) got = d.L.T[i]; if (k == 0) { /* steer the tank into the tree: make the tree its next step */ } }
   d.L.T[i] = 4; d.R.rub = []; d.R.stump = []; const out = X.L.T; void out; const r1 = window.WLSugar.forest.chewed(i, 4, false, X), st = d.R.stump.slice(), r2 = window.WLSugar.forest.chewed(i, 4, true, X); return {r1, st, r2};`);
 ok('a tank chewing a forest tree leaves a STUMP (saved in the run); the Potato Drill leaves rubble as before', r.r1 == 16 && r.st.length == 1 && r.r2 == 6, r);
 r = await S(`d.startLevel(1, 'normal'); const i = d.L.T.findIndex(v => v == 4); return i < 0 ? 'none' : window.WLSugar.forest.chewed(i, 4, false, X);`);
 ok('on a level without grove floor a chewed tree is rubble, exactly as before', r == 6 || r == 'none', r);
 r = await S(mkForest + `const tr = window.__trees.slice(0, 3).map(([x, y]) => y*d.GW + x); for (const i of tr) { d.L.T[i] = 16; d.R.rub.push(i); } d.R.stump = tr.slice(); const snap = JSON.parse(JSON.stringify(d.R)); d.startLevel(1, 'normal', snap);
   /* the resumed level is a fresh layout, so put the grove back, then restore */ return tr.map(i => d.L.T[i]);`);
 ok('a saved run keeps its stumps (put back as stumps, not rubble, when it is loaded)', r.every(v => v == 16), r);
 // regrowth
 r = await S(mkForest + `const st = window.__trees.slice(0, 40).map(([x, y]) => y*d.GW + x); const set = () => { for (const i of st) d.L.T[i] = 16; d.R.stump = st.slice(); d.R.rub = st.slice(); d.R.wave = 3; X.hero.x = 1e5; };
   set(); const g1 = F.waveEnd(X) || []; set(); const g2 = F.waveEnd(X) || []; return {n:g1.length, same:g1.join() == g2.join(), left:d.R.stump.length, rubGone:g1.every(i => !d.R.rub.includes(i)), tree:g1.every(i => d.L.T[i] == 4)};`);
 ok('after a wave about 1 stump in 4 grows back (seeded: the same ones every time), taken off the saved lists', r.n >= 5 && r.n <= 17 && r.same && r.rubGone && r.tree, r);
 r = await S(mkForest + `const st = window.__trees.slice(0, 40).map(([x, y]) => y*d.GW + x); for (const i of st) d.L.T[i] = 16; d.R.stump = st.slice(); d.R.wave = 3; const g0 = (F.waveEnd(X) || [])[0];
   for (const i of st) d.L.T[i] = 16; d.R.stump = st.slice(); X.hero.x = (g0 % d.GW + .5)*X.TS; X.hero.y = (Math.floor(g0/d.GW) + .5)*X.TS; X.hero.dead = 0; const g1 = F.waveEnd(X) || []; return {g0, under:g1.includes(g0)};`);
 ok('a stump with your hero standing on it does not grow back', r.g0 != null && !r.under, r);
 r = await S(`d.startLevel(1, 'normal'); const L2 = d.L, GW = d.GW, GH = d.GH, x = Math.floor(GW*.5); for (let y = 0; y < GH; y++) L2.T[y*GW + x] = 1; const gy = L2.sp[0].y, i = gy*GW + x; L2.T[i] = 16; L2.T[(GH - 1)*GW + 0] = 8; L2._forest = null; d.dirty(); d.update(0);
   d.R.stump = [i]; const res = []; for (let w = 0; w < 30; w++) { d.R.wave = w; L2.T[i] = 16; d.R.stump = [i]; F.waveEnd(X); res.push(L2.T[i]); } return {grew:res.filter(v => v == 4).length};`);
 ok('a stump that is the only way through a wall NEVER grows back (30 waves tried)', r.grew == 0, r);
 // towers in trees
 r = await S(mkForest + `const [tx, ty] = window.__trees.find(([x, y]) => x > 12 && y > 2) || window.__trees[0]; const can = PL.canPlace(X, tx, ty); const i = PL.add(X, tx, ty); const opts = d.L.spots[i].opts;
   d.R.spots[i] = {t:'sprinkle', lv:1, br:null, hp:140}; const st = X.bStats(d.R.spots[i]); const flat = d.L.spots.findIndex((s, j) => j != i && d.L.T[s.y*d.GW + s.x] == 0); d.R.spots[flat] = {t:'sprinkle', lv:1, br:null, hp:140}; const st2 = X.bStats(d.R.spots[flat]);
   d.dirty(); d.update(.05); const ti = ty*d.GW + tx, FT = d.field(d.L, true); return {can, opts:opts.join(), ratio:+(st.rng/st2.rng).toFixed(3), held:F.held(d.L, ti), tank:FT[ti] >= 1e8};`);
 ok('any lollipop tree can hold a tower: only the shooting kinds (on level 1 that is just the Sprinkle Tower), 25% more range, and tanks never chew that tree', r.can && r.opts == 'sprinkle' && Math.abs(r.ratio - 1.25) < .03 && r.held && r.tank, r);
 // the Lollipop Tree tower
 r = await S(mkForest + `let gx = -1, gy = -1; for (let y = 2; y < d.GH - 2 && gx < 0; y++) for (let x = 12; x < d.GW - 7; x++) if (d.L.T[y*d.GW + x] == 8 && !d.L.path.has(y*d.GW + x) && PL.canPlace(X, x, y)) { gx = x; gy = y; break; }
   const i = PL.add(X, gx, gy), opts = d.L.spots[i].opts; let gi = -1; for (let y = 1; y < 5 && gi < 0; y++) for (let x = 7; x < 9; x++) if (d.L.T[y*d.GW + x] == 0 && PL.canPlace(X, x, y)) { gi = PL.add(X, x, y); break; } const gOpts = gi >= 0 ? d.L.spots[gi].opts : [];
   return {gx, gy, grove:opts.includes('ltree'), grass:gOpts.includes('ltree'), gOpts:gOpts.length};`);
 ok('the Lollipop Tree tower is offered on grove floor and never on grass', r.grove && !r.grass && r.gOpts > 3, r);
 r = await S(mkForest + `d.startWave(); d.enemies.length = 0; d.spawnQ.forEach(q => q.at = 1e9); let gx = -1, gy = -1; for (let y = 2; y < d.GH - 2 && gx < 0; y++) for (let x = 12; x < d.GW - 7; x++) if (d.L.T[y*d.GW + x] == 8 && PL.canPlace(X, x, y)) { gx = x; gy = y; break; }
   const i = PL.add(X, gx, gy); d.R.spots[i] = {t:'ltree', lv:1, br:null, hp:220}; const s2 = d.L.spots[i]; const mk = (dx) => { d.spawnEnemy('kale', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 1000; e.armor = 0; e.x = s2.px + dx; e.y = s2.py; e.root = 99; return e; };
   const a = mk(30), far = mk(200); const st = X.bStats(d.R.spots[i]); d.towerTick(i, d.R.spots[i], .05); const dmgA = 1000 - a.hp, dmgF = 1000 - far.hp, stk = a.stacks;
   d.R.spots[i].br = 0; const st0 = X.bStats(d.R.spots[i]); d.R.spots[i].br = 1; a.root = 0; d.R.spots[i].cd = 0; d.towerTick(i, d.R.spots[i], .05); return {dmgA:+dmgA.toFixed(1), dmgF, stk, stk2:a.stacks, root:a.root, rngRatio:+(st0.rng/st.rng).toFixed(2)};`);
 ok('it swats every enemy in reach and sticks a slow stack on each; far ones are untouched', r.dmgA > 5 && r.dmgF == 0 && r.stk == 1, r);
 ok('Taffy Wrappers stick two stacks and hold for a moment; Giant Swirl reaches 40% further', r.stk2 == 3 && r.root >= .5 && r.rngRatio == 1.4, r);
 // drawing
 r = await S(mkForest + `try { const [tx, ty] = window.__trees[2]; const i = PL.add(X, tx, ty); d.R.spots[i] = {t:'gumball', lv:2, br:null, hp:140}; for (let k = 0; k < 5; k++) d.update(.05); return 'ok'; } catch (e) { return String(e); }`);
 await p.waitForTimeout(800); await p.screenshot({path:'dev-tests/art/sugar-forest.png'});
 ok('a forest level draws (canopy, a tower in a tree) with no error', r == 'ok', r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 await b.close(); })();

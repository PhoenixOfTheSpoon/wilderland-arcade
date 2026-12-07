// 25f: Sugar Siege: combos reach 170 px (were 100: almost never happened); Hero power / reach / speed work for every hero
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), PL = window.WLSugar.place, HS = window.WLSugar.heroes, TS = 32; ' + s + ' })()');
 let r = await S(`const out = {}; for (const n of [1, 5, 12, 20]) { d.startLevel(n, 'normal'); const sp = d.L.spots; let pairs = 0; for (let i = 0; i < sp.length; i++) for (let j = i + 1; j < sp.length; j++) if (Math.hypot(sp[i].px - sp[j].px, sp[i].py - sp[j].py) <= PL.NEAR) pairs++; out[n] = pairs; } return {near:PL.NEAR, out}`);
 ok('combo reach is 170 and every tested level has at least 8 pairs of spots close enough', r.near == 170 && Object.values(r.out).every(v => v >= 8), r);
 r = await S(`d.startLevel(1, 'normal'); d.R.coins = 99999; const sp = d.L.spots; let a = -1, c = -1; for (let i = 0; i < sp.length && a < 0; i++) for (let j = 0; j < sp.length; j++) { const q = Math.hypot(sp[i].px - sp[j].px, sp[i].py - sp[j].py); if (i != j && q > 100 && q <= 170) { a = i; c = j; break; } }
   d.build(a, 'sprinkle'); const X = d.X(); const before = X.bStats ? X.bStats(d.R.spots[a]).dmg : null; d.build(c, 'ginger'); const cb = PL.combo(d.R.spots[a], a, null, X).map(q => q.k); const s2 = {dmg:100, rng:100, rate:1}; PL.combo(d.R.spots[a], a, s2, X); return {a, c, cb, dmg:s2.dmg}`);
 ok('a Sprinkle Tower with a Gingerbread House 100 to 170 px away now gets Cookie Cheer (+12% damage)', r.cb.includes('cheer') && Math.abs(r.dmg - 112) < 1e-6, r);
 // heroes
 r = await S(`for (let q = 1; q < 24; q++) d.SV.done[q] = {s:1, d:'normal'}; d.startLevel(6, 'normal'); d.pickHero('knight'); d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero, X = d.X(); const mk = dist => { d.spawnEnemy('foot', {x:21, y:d.KY}); const e = d.enemies[d.enemies.length - 1]; e.x = H.x + dist; e.y = H.y; e.sp = 0; e.hp = e.max = 500; return e; };
   H.x = 20*TS; H.y = (d.KY + .5)*TS; const e = mk(64); const hit = () => { H.cd = 0; H.inv = 9; H.face = 0; X.keys.j = true; d.update(0.02); X.keys.j = false; const cd = H.cd; return {lost:500 - e.hp, cd}; };
   d.R.wand.r = 0; d.R.wand.s = 0; const h0 = hit(); e.hp = 500; d.R.wand.r = 5; const h1 = hit(); e.hp = 500; d.R.wand.s = 4; const h2 = hit(); d.R.wand.r = 0; d.R.wand.s = 0; return {h0, h1, h2}`);
 ok('Knight: an enemy 64 px away is out of reach at Hero reach 0 and is hit at Hero reach 5', r.h0.lost == 0 && r.h1.lost > 0, r);
 ok('Knight: Hero speed 4 shortens the time between sweeps', r.h2.cd < r.h1.cd*.8, {a:r.h1.cd, b:r.h2.cd});
 r = await S(`d.enemies.length = 0; d.endWave(); d.pickHero('donut'); d.enemies.length = 0; d.spawnQ.length = 0; const H = d.hero; H.x = 20*TS; H.y = (d.KY + .5)*TS; d.spawnEnemy('foot', {x:21, y:d.KY}); const e = d.enemies[d.enemies.length - 1]; e.x = H.x + 190; e.y = H.y; e.sp = 0; e.hp = e.max = 500;
   d.R.wand.r = 0; H.cd = 0; H.inv = 9; d.update(0.02); const far0 = H.cd > 0; d.R.wand.r = 5; H.cd = 0; d.update(0.02); const far1 = H.cd > 0; d.R.wand.r = 0; return {far0, far1}`);
 ok('Donut Lord: an enemy 190 px away is too far at Hero reach 0 and gets a donut at Hero reach 5', !r.far0 && r.far1, r);
 r = await S(`const W0 = d.X().wandStats(); return {rng:W0.rng, rate:Math.round(W0.rate*100)/100}`); ok('the Sugar Sorcerer numbers are unchanged (range 140 at level 0)', r.rng == 140, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();

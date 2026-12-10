// 24w: Sugar Siege maps generation 2 (bigger, one layout per level name), bridges never blocked, old runs keep the old map, Creative mode, the Mush Mushy
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 420) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), TS = 32; ' + s + ' })()');
 // the old generator, exactly as before (level 2 and 7 hashes taken from build 24v)
 let r = await S(`const h = L => { let x = 0; for (let i = 0; i < L.T.length; i++) x = (x*31 + L.T[i] + 7) % 1000000007; return x + ':' + L.spots.length + ':' + L.sp.map(s => s.x + ',' + s.y).join('|'); }; const o = [2, 7, 19].map(n => { const L = d.genLevel(n); return [d.GW, d.GH, d.KY, h(L)].join(' '); }); return o;`);
 console.log('OLD ' + JSON.stringify(r)); ok('the first generator still gives 36 x 22 fields with the keep on row 11', r.every(x => /^36 22 11 /.test(x)), 0);
 const old = require('fs').existsSync(__dirname + '/sugar-maps-old.json') ? JSON.parse(require('fs').readFileSync(__dirname + '/sugar-maps-old.json', 'utf8')) : null;
 ok('…and exactly the same maps as before this build (hashes in sugar-maps-old.json)', !!old && JSON.stringify(old) == JSON.stringify(r), old ? 0 : 'no baseline file');
 r = await S(`const out = []; for (let n = 1; n <= 24; n++) { const L = d.genLevel(n, 2), F = d.field(L, false), GW = d.GW, GH = d.GH; const reach = L.sp.every(s => F[s.y*GW + s.x] < 1e8); let brg = 0, blocked = 0, kinds = {};
   for (let i = 0; i < L.T.length; i++) { const v = L.T[i]; kinds[v] = (kinds[v] || 0) + 1; if (v == 3) { brg++; if (F[i] >= 1e8) blocked++; } }
   let sig = 0; for (let i = 0; i < L.T.length; i++) sig = (sig*31 + L.T[i] + 7) % 1000000007; out.push({n, w:GW, h:GH, reach, brg, blocked, spots:L.spots.length, sp:L.sp.length, look:!!L.look, sig, kinds, name:L.name}); } return out;`);
 ok('24 new maps: all bigger than 36 x 22, every Broccoli Field reaches the keep', r.length == 24 && r.every(x => x.w >= 44 && x.h >= 26 && x.reach), r.filter(x => !x.reach).map(x => x.n));
 ok('no bridge tile is cut off (every bridge can be walked to the keep)', r.every(x => x.blocked == 0), r.filter(x => x.blocked).map(x => [x.n, x.brg, x.blocked]));
 ok('every map is different and has its own colours', new Set(r.map(x => x.sig)).size == 24 && r.every(x => x.look), 0);
 ok('enough places: at least 12 ready-made spots on every map', r.every(x => x.spots >= 12), r.map(x => x.spots));
 const k = n => r[n - 1].kinds; ok('the names fit: the Meadow is open, the Lake and Bog and Shore have water, the Thicket is mostly trees, the Crags are rocky, the Moor has lone trees',
   (k(1)[1] || 0) + (k(1)[4] || 0) < 40 && !k(1)[2] && k(5)[2] > 80 && k(9)[2] > 30 && k(7)[2] > 100 && k(11)[4] > 250 && k(6)[1] > 80 && k(10)[4] >= 15 && !k(10)[2], {m:k(1), lake:k(5), thicket:k(11)});
 console.log('SIZES ' + r.map(x => x.n + ':' + x.w + 'x' + x.h + '/' + x.spots + 'sp/' + x.brg + 'br').join(' '));
 // a run saved before this build keeps its old map
 r = await S(`for (let q = 1; q < 24; q++) d.SV.done[q] = {s:1, d:'normal'}; const oldRun = {n:7, diff:'normal', wave:2, phase:'build', coins:500, keepLv:1, keepHP:400, specs:{}, wand:{d:0, r:0, s:0}, spots:d.genLevel(7).spots.map(() => null), rub:[], t:50, flood:0, stormCd:0, reload:0};
   d.startLevel(7, 'normal', oldRun); const a = {w:d.GW, h:d.GH, gv:d.L.gv, wave:d.R.wave, coins:d.R.coins}; d.startLevel(7, 'normal'); return {a, b:{w:d.GW, h:d.GH, gv:d.L.gv, rgv:d.R.gv}};`);
 ok('an old saved run on level 7 opens on its old 36 x 22 map with its wave and coins; a new run gets the new 50 x 28 one (31r: layout 3, the same shape with the new ground)', r.a.w == 36 && r.a.h == 22 && r.a.gv == 1 && r.a.wave == 2 && r.a.coins == 500 && r.b.w == 50 && r.b.h == 28 && r.b.gv == 3 && r.b.rgv == 3, r);
 // play a wave on a big map: nothing throws, enemies arrive
 r = await S(`d.startLevel(20, 'normal'); d.startWave(); d.hero.max = d.hero.hp = 99; let moved = 0; const k0 = d.R.keepHP; for (let q = 0; q < 3200 && d.scr() == 'play' && d.R.phase == 'wave' && d.R.keepHP >= k0; q++) { d.hero.inv = 9; d.update(0.05); } return {w:d.GW, keepLost:k0 - d.R.keepHP, scr:d.scr(), alive:d.enemies.filter(e => !e.dead).length, t:Math.round(d.R.t)};`);
 ok('level 20 (62 x 34): a whole undefended wave walks the map and reaches the keep', r.w == 62 && r.keepLost > 0, r);
 // Creative mode
 await S(`d.setScr('map'); return 1`); await p.waitForTimeout(300);
 await p.evaluate(() => [...document.querySelectorAll('.ss-card .ss-row')].find(x => /Creative mode/.test(x.textContent)).querySelector('button').click()); await p.waitForTimeout(300);
 r = await p.evaluate(() => ({open:window.WLSugar.creative.isOpen(), slots:[...document.querySelectorAll('button')].filter(x => /My map \d/.test(x.textContent)).length})); ok('Creative mode opens from the Sugar Map with 6 map slots', r.open && r.slots == 6, r);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /My map 1/.test(x.textContent)).click()); await p.waitForTimeout(200);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == 'River').click()); await p.waitForTimeout(100);
 const box = await p.evaluate(() => { const c = document.querySelectorAll('canvas'); const r = c[c.length - 1].getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height}; });
 await p.mouse.move(box.x + box.w*.5, box.y + 4); await p.mouse.down(); await p.mouse.move(box.x + box.w*.5, box.y + box.h - 4, {steps:60}); await p.mouse.up(); await p.waitForTimeout(200);
 r = await p.evaluate(() => { const C = window.WLSugar.creative._dbg(), m = C.M(); return {riv:(m.t.match(/2/g) || []).length, w:m.w, h:m.h, saved:!!localStorage.getItem(C.key())}; });
 ok('painting a river from top to bottom works and is saved', r.riv >= r.h - 2 && r.saved, r);
 await p.keyboard.type('hello'); r = await p.evaluate(() => window.WLSugar.creative.isOpen()); ok('typing does nothing in the editor', r, r);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == '▶ Normal').click()); await p.waitForTimeout(500);
 r = await S(`const F = d.field(d.L, false), GW = d.GW; return {scr:d.scr(), cm:!!d.R.cm, w:GW, h:d.GH, coins:d.R.coins, name:d.L.name, reach:d.L.sp.every(s => F[s.y*GW + s.x] < 1e8), brg:[...d.L.T].filter(v => v == 3).length, ed:window.WLSugar.creative.isOpen()};`);
 ok('playing it: your 50 x 28 map, the normal starting coins (232 on Normal), and the walled-off field got a way across the river', r.scr == 'play' && r.cm && r.w == 50 && r.h == 28 && r.coins == Math.round(290*.8) && r.reach && r.brg >= 1 && !r.ed, r);
 r = await S(`const done0 = JSON.stringify(d.SV.done), best0 = d.SV.best || 0; d.R.wave = d.wavesOf(d.R.n); d.winLevel(); return {scr:d.scr(), same:JSON.stringify(d.SV.done) == done0, best:(d.SV.best || 0) == best0, run:d.SV.run};`);
 ok('winning a Creative map gives no score and no level progress', r.scr == 'won' && r.same && r.best && !r.run, r);
 // survives a reload (maps and a run in progress)
 await S(`const C = window.WLSugar.creative; d.setScr('map'); return 1`); await p.evaluate(() => [...document.querySelectorAll('.ss-card .ss-row')].find(x => /Creative mode/.test(x.textContent)).querySelector('button').click()); await p.waitForTimeout(200);
 await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent == '▶ Easy').click()); await p.waitForTimeout(300); await S(`d.startWave(); for (let q = 0; q < 10; q++) d.update(0.05); d.endWave(); return 1`);
 await p.evaluate(() => window.WLSugar.close()); await p.reload(); await p.waitForTimeout(5000); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(3000);
 r = await p.evaluate(() => { const row = [...document.querySelectorAll('.ss-card .ss-row')].find(x => /Continue your Creative map/.test(x.textContent)); const d = window.WLSugar._dbg(); return {row:row ? row.textContent.slice(0, 80) : null, run:d.SV.run ? {cm:!!d.SV.run.cm, n:d.SV.run.n, wave:d.SV.run.wave} : null, scr:d.scr(), rows:[...document.querySelectorAll('.ss-card .ss-row')].map(x => x.textContent.slice(0, 30))}; }); ok('after a reload the Sugar Map offers Continue your Creative map', r.row && /My map 1 · wave 2/.test(r.row), r);
 await p.evaluate(() => [...document.querySelectorAll('.ss-card .ss-row')].find(x => /Continue your Creative map/.test(x.textContent)).querySelector('button').click()); await p.waitForTimeout(300);
 r = await S(`return {scr:d.scr(), w:d.GW, wave:d.R.wave, riv:[...d.L.T].filter(v => v == 2).length}`); ok('…and it continues on the same map at wave 2', r.scr == 'play' && r.w == 50 && r.wave == 1 && r.riv > 10, r);
 // Mush Mushy
 r = await S(`d.startLevel(8, 'normal'); d.startWave(); d.enemies.length = 0; d.spawnQ.length = 0; d.hero.max = d.hero.hp = 99; d.R.coins = 9999; const si = d.L.spots.findIndex(s => !s.gate); d.build(si, d.L.spots[si].opts[0]); const sp = d.L.spots[si];
   const e = d.spawnMush(d.L.sp[0]); const look = {k:e.k, n:d.X().EN[e.k].n}; let pops = 0, kids = [], guard = 0; while (!e.dead && guard++ < 40) { const n0 = d.enemies.length; d.killE(e); if (!e.dead) { pops++; const kid = d.enemies[n0]; if (kid) kids.push(kid); } }
   const k1 = kids[0]; k1.x = sp.px + 30; k1.y = sp.py; const n1 = d.enemies.length; d.killE(k1); const b = d.R.spots[si]; const buff = b.spk; const far = kids[1]; far.x = sp.px + 400; far.y = sp.py; b.spk = 0; d.killE(far); const farBuff = b.spk || 0;
   b.spk = 5; b.jam = 0; const t0 = {}; let fast = 0, slow = 0; return {look, pops, kids:kids.length, kidK:k1.k, bomb:!!d.X().EN[k1.k].bomb, kidDead:!!k1.dead, more:d.enemies.length - n1, buff, farBuff, P:d.MUSH_P, R:d.SPK_R, X:d.SPK_X, T:d.SPK_T};`);
 ok('Mush Mushy: is a Mushroom to look at; gets up 10 times, dropping a Little Mushroom each time; a Little Mushroom that is killed stays dead and drops nothing', r.look.k == 'shroom' && r.look.n == 'Mushroom' && r.pops == 10 && r.kids == 10 && r.kidK == 'mini' && r.bomb && r.kidDead && r.more == 0, r);
 ok('a killed Little Mushroom bursts into sprinkles: a tower within 110 px works 1.25x as fast for 5 seconds; a tower far away gets nothing', r.buff == 5 && r.farBuff == 0 && r.R == 110 && r.X == 1.25 && r.T == 5, r);
 { const r2 = await S(`d.enemies.length = 0; d.spawnEnemy('mini', d.L.sp[0]); const m = d.enemies[d.enemies.length - 1]; let ups = 0; d.killE(m); if (!m.dead) ups++; return {ups}`); ok('an ordinary Little Mushroom does not get back up either (it used to, once)', r2.ups == 0, r2); }
 ok('25b: the Mush Mushy chance is OFF on every difficulty (it was 1% / 1.5% / 2%)', r.P.easy == 0 && r.P.normal == 0 && r.P.hard == 0, r.P);
 { const r3 = await S(`d.startLevel(8, 'hard'); let mush = 0; for (let w = 0; w < 6; w++) { d.startWave(); for (let k = 0; k < 1200 && d.R.phase == 'wave' && d.scr() == 'play'; k++) { d.hero.inv = 9; d.R.keepHP = 9999; d.update(0.05); mush += d.enemies.filter(e => e.mush).length; } if (d.scr() != 'play') break; if (d.R.phase == 'wave') d.endWave(); } d.enemies.length = 0; d.spawnEnemy('mini', d.L.sp[0]); return {mush, x:d.enemies[d.enemies.length - 1].dmgX, X:d.MINI_DMGX};`); ok('six Hard waves: not one Mush Mushy; a Little Mushroom hits at 0.75 (was 1.25)', r3.mush == 0 && r3.x == .75 && r3.X == .75, r3); }
 r = await S(`d.startLevel(8, 'normal'); d.startWave(); d.enemies.length = 0; d.hero.max = d.hero.hp = 99; const e = d.X().enemies; d.spawnEnemy('shroom', d.L.sp[0]); const m = d.enemies[d.enemies.length - 1]; let pops = 0, g = 0; while (!m.dead && g++ < 20) { d.killE(m); if (!m.dead) pops++; } return {pops};`);
 ok('an ordinary Mushroom still gets up 4 times', r.pops == 4, r);
 r = await p.evaluate(() => /mush mushy/i.test(JSON.stringify(window.WLQ && window.WLQ.WN || '') + document.body.innerText)); ok('the Mush Mushy is not in What’s New or anywhere on screen', !r, r);
 const bad = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', bad.length == 0, bad.slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();

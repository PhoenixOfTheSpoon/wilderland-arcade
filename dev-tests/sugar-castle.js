// 29u: Sugar Siege bigger castle (sugar-castle.js): castle levels 6-10 after Keep level 5: more health, bigger look, candy cannons. Picture: sugar-castle.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), C = window.WLSugar.castle, X = window.WLSugar.X; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r;
 ok('the castle file loaded', await S('return !!(C && C.row && C.tick)'));
 // a Keep at level 5 (as the admin tool does it)
 await S(`d.startLevel(1, 'normal'); const R = X.R; R.keepLv = 1; R.specs = {}; for (let l = 2; l <= 5; l++) { R.keepLv = l; R.specs[l] = 'x' + l; } R.specs = {2:'cottage', 3:'treasury', 4:'garrison', 5:'fudge'}; R.keepHP = X.keepMax(); R.coins = 200000; d.SV.cubes = 100;   /* 31y: castle levels 6-10 cost Sugar Cubes */`);
 await p.keyboard.press('k'); await p.waitForTimeout(500);
 r = await p.evaluate(() => ({h:(document.querySelector('.ss-h') || {}).innerText, rows:[...document.querySelectorAll('.ss-row')].map(x => x.innerText.split('\n')[0])}));
 ok('at Keep level 5 the panel offers "Grow into castle level 6" (and shows level 5 / 10)', /5 \/ 10/.test(r.h) && r.rows.includes('Grow into castle level 6'), r);
 const grow = () => p.evaluate(() => { const row = [...document.querySelectorAll('.ss-row')].find(x => /^Grow into castle level/.test(x.innerText)); const bt = row && row.querySelector('button'); if (bt) bt.click(); return bt ? bt.innerText : null; });
 const m5 = await S('return X.keepMax()'); r = await grow(); await p.waitForTimeout(200); let st = await S('return {lv:X.R.keepLv, max:X.keepMax(), hp:X.R.keepHP, c:X.R.coins, cubes:d.SV.cubes}');
 ok('growing to castle level 6 costs 2 Sugar Cubes (31y: not coins) and gives more Keep health (topped up)', /2 Sugar Cubes/.test(r) && st.lv == 6 && st.max > m5 && st.hp == st.max && st.c == 200000 && st.cubes == 98, {r, m5, st});
 for (let i = 0; i < 4; i++) { await grow(); await p.waitForTimeout(150); }
 r = await p.evaluate(() => ({h:(document.querySelector('.ss-h') || {}).innerText, grow:[...document.querySelectorAll('.ss-row')].some(x => /^Grow into castle/.test(x.innerText))})); st = await S('return {lv:X.R.keepLv, max:X.keepMax(), c:X.R.coins, cubes:d.SV.cubes}');
 ok('it goes to level 10 (The Sugar Castle · level 10 / 10) and no further (2 + 3 + 4 + 5 + 6 Sugar Cubes, no coins)', st.lv == 10 && /Castle · level 10 \/ 10/.test(r.h) && !r.grow && st.c == 200000 && st.cubes == 100 - 20, {st, r});
 ok('level 10 health is 3.25 times level 1 (the game\'s own +25% a level)', Math.abs(st.max/500 - 3.25) < .01, st.max);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // cannons
 r = await S(`return [5, 6, 7, 8, 10].map(l => { const c = C.can(l); return c ? l + ':' + c.n + 'x' + c.dmg + '@' + c.rng : l + ':none'; });`); ok('cannons from level 6; two at level 8, three at 10; further and stronger each level', r.join() == '5:none,6:1x22@200,7:1x31@255,8:2x40@270,10:3x58@300', r);
 r = await S(`d.startWave(); d.enemies.length = 0; d.spawnEnemy('avocado', d.L.sp[0]); const e = d.enemies[0]; e.freeze = 99; e.hp = e.max = 99999; const k = X.KEEP(); e.x = k.x + 150; e.y = k.y; X.hero.x = k.x - 900; X.hero.y = k.y; const h = e.hp; let shots = 0; for (let i = 0; i < 30; i++) { e.freeze = 99; d.update(.05); shots = Math.max(shots, X.shots.filter(s => s.kind == 'castle').length); } return {hit:h - e.hp, shots};`);
 ok('the castle cannons fire at an enemy near the Keep (three at once at level 10)', r.hit > 50 && r.shots >= 3, r);
 r = await S(`d.enemies[0].x = X.KEEP().x + 600; const h = d.enemies[0].hp; X.shots.length = 0; for (let i = 0; i < 30; i++) { d.enemies[0].freeze = 99; d.update(.05); } return X.shots.filter(s => s.kind == 'castle').length;`); ok('they do not fire at enemies far from the Keep', r == 0, r);
 r = await S(`X.R.keepLv = 5; d.enemies[0].x = X.KEEP().x + 150; X.shots.length = 0; for (let i = 0; i < 30; i++) { d.enemies[0].freeze = 99; d.update(.05); } X.R.keepLv = 10; return X.shots.filter(s => s.kind == 'castle').length;`); ok('a level 5 Keep has no cannons (as before)', r == 0, r);
 r = await S('return [1, 5, 6, 10].map(l => +C.scale(l).toFixed(3));'); ok('the castle looks bigger each level, but grows slower past 5', r.join() == '1,1.32,1.355,1.495', r);
 // picture: the Keep at 5, 6, 8 and 10
 await S('d.enemies.length = 0; X.R.phase = "build";');
 for (const lv of [5, 6, 8, 10]) { await S(`X.R.keepLv = ${lv}; X.hero.x = X.KEEP().x + 120;`); await p.waitForTimeout(350); const box = await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, k = X.KEEP(); const cv = [...document.querySelectorAll('canvas')].sort((a, c) => c.width*c.height - a.width*a.height)[0], R2 = cv.getBoundingClientRect(); return {l:R2.left, t:R2.top, w:R2.width, cw:cv.width/(window.devicePixelRatio || 1)}; });
   await p.screenshot({path:__dirname + '/sugar-castle-' + lv + '.png'}); }
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();

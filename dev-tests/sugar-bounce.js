// 29o: Sugar Siege Bouncy Houses (sugar-bounce.js): built like a tower (3 a level), pull enemies in, BOING them back, throw candy, heal the hero inside.
// Only the big Keep matters for losing (Jonah). Picture: sugar-bounce.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), Bo = window.WLSugar.bounce, X = window.WLSugar.X, PL = window.WLSugar.place; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 ok('the Bouncy House file loaded, and it is a building you can build from level 1', await S('return !!(Bo && Bo.tick && Bo.pull && X.BT.bounce && X.BT.bounce.from == 1 && window.WLSugar.artFn.bounce)'));
 // place three near the keep
 r = await S(`d.startLevel(1, 'normal'); X.R.coins = 99999; const out = []; const TS = X.TS, kx = Math.floor(X.KEEP().x/TS), ky = Math.floor(X.KEEP().y/TS);
   for (let rad = 4; rad < 14 && out.length < 4; rad++) for (let dy = -rad; dy <= rad && out.length < 4; dy++) for (let dx = -rad; dx <= rad && out.length < 4; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != rad) continue; if (PL.canPlace(X, kx + dx, ky + dy)) { const i = PL.add(X, kx + dx, ky + dy); if (i >= 0) out.push(i); } }
   window.__sp = out; return out.length;`);
 ok('(found 4 free places near the Keep)', r == 4, r);
 r = await S(`const res = []; for (const i of __sp) { const c0 = X.R.coins; d.build(i, 'bounce'); res.push(X.R.spots[i] && X.R.spots[i].t == 'bounce' ? c0 - X.R.coins : 0); } return {res, full:Bo.full(X.R)};`);
 ok('three can be built at 120 each, then the build menu has no more (3 a level)', r.res.filter(v => v == 120).length >= 3 && r.full, r);
 await S(`for (const i of __sp.slice(3)) if (X.R.spots[i] && X.R.spots[i].t == 'bounce') X.R.spots[i] = null; window.__h = __sp[0]; for (const i of __sp.slice(1, 3)) X.R.spots[i] = null;`);
 // the build menu (free placement panel) hides it when 3 stand
 r = await S(`return Object.keys(X.BT).filter(k => !(k == 'bounce' && Bo.full(X.R))).includes('bounce');`); ok('with one standing the menu offers it again', r);
 r = await S(`const b = X.R.spots[__h], s = X.L.spots[__h]; return {hp:b.hp, max:d.bMaxHP(b), txt:Bo.txt(b, {dmg:7}), x:s.px, y:s.py};`); ok('it has health (156 at level 1) and a stat line', r.hp > 100 && /BOING/.test(r.txt), r);
 // PULL: an enemy walking past nearby is drawn in and bounces on it
 await S(`d.startWave(); d.enemies.length = 0;`);
 const at = (k, dx, dy) => `(() => { d.spawnEnemy('${k}', d.L.sp[0]); const e = d.enemies[d.enemies.length - 1]; const s = X.L.spots[__h]; e.x = s.px + ${dx}; e.y = s.py + ${dy}; return e; })()`;
 r = await S(`const e = ${at('kale', 60, 0)}; e.bully = 0; e.hp = e.max = 9999; const s = X.L.spots[__h]; X.hero.x = s.px + 600; X.hero.y = s.py; let closest = 999, hit = 0; const b = X.R.spots[__h], h0 = b.hp; for (let i = 0; i < 40; i++) { d.update(.05); closest = Math.min(closest, Math.hypot(e.x - s.px, e.y - s.py)); } return {closest, hurt:h0 - b.hp, pullT:e.pullT};`);
 ok('PULL: an enemy 60 away walks to the house and bounces on it (the house takes a little damage)', r.closest < 30 && r.hurt > 0, r);
 r = await S(`const e = d.enemies[0], s = X.L.spots[__h]; let far = 0, boing = 0; for (let i = 0; i < 60; i++) { d.update(.05); const dd = Math.hypot(e.x - s.px, e.y - s.py); if (dd > far) far = dd; if (e.bounceT > 0) boing = 1; } return {far, boing};`);
 ok('BOING: it bounces the enemy back off it', r.boing && r.far > 40, r);
 r = await S(`const e = d.enemies[0]; for (let i = 0; i < 200; i++) d.update(.05); return {pullT:e.pullT};`); ok('an enemy is never held more than 6 s in all', r.pullT > 1 && r.pullT <= 6.05, r);
 r = await S(`d.enemies.length = 0; const boss0 = d.boss; const e = ${at('foot', 300, 0)}; e.freeze = 99; e.hp = e.max = 9999; const s = X.L.spots[__h]; e.x = s.px + 100; const h = e.hp; for (let i = 0; i < 40; i++) { e.freeze = 99; d.update(.05); } return {h, now:e.hp};`);
 ok('SHOOT: it throws candy at an enemy in range', r.now < r.h, r);
 r = await S(`d.enemies.length = 0; d.spawnEnemy('lettuce', d.L.sp[0]); const e = d.enemies[0]; const s = X.L.spots[__h]; e.x = s.px + 50; e.y = s.py; for (let i = 0; i < 20; i++) d.update(.05); return e.pullT | 0;`); ok('a Lettuce Healer is not pulled', r == 0, r);
 // HEAL
 r = await S(`d.enemies.length = 0; const H = X.hero, s = X.L.spots[__h]; H.hp = 1; H.regen = -999; const m = window.WLSugar.heroes ? window.WLSugar.heroes.max(X.R.hero) : 2; let at2 = -1; for (let i = 0; i < 160; i++) { H.x = s.px; H.y = s.py - 4; H.regen = -999; d.update(.05); if (H.hp > 1) { at2 = i*.05; break; } } return {at2, hp:H.hp, m};`);
 ok('HEAL: the hero standing inside gets a heart back after 6 s', r.at2 > 5.5 && r.at2 < 6.6, r);
 // losing: only the main Keep
 r = await S(`d.breakB(__h); const b = X.R.spots[__h]; return {rub:b.rub, phase:X.R.phase, keep:X.R.keepHP > 0, lost:d.scr || ''};`); ok('knocked flat it is rubble and the level goes on (only the big Keep matters)', r.rub && r.keep && r.phase == 'wave', r);
 // branches
 r = await S(`X.R.spots[__h].rub = 0; X.R.spots[__h].hp = 100; const b = X.R.spots[__h]; b.lv = 3; b.br = 0; const m = Bo.txt(b, {dmg:7}); b.br = 1; const pa = Bo.txt(b, {dmg:7}); b.br = null; return {m, pa};`);
 ok('branches: Mega Bouncer pulls from further and boings more often; Party Castle heals faster', /BOING every 1.5/.test(r.m) && /every 3.5 s/.test(r.pa), r);
 // picture: the looks at each level and both branches
 await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, cv = document.createElement('canvas'), Z = 3; cv.id = 'bp'; cv.width = 6*70*Z; cv.height = 90*Z; const g = cv.getContext('2d'); g.fillStyle = '#e4f4d0'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z);
   [[1, null], [2, null], [3, null], [3, 0], [3, 1], [3, 1, 1]].forEach(([lv, br, l5], i) => { g.save(); g.translate(35 + i*70, 78); SS.artFn.bounce(g, {lv, br, l5, sq:i == 1 ? .3 : 0}, lv + (br != null ? 1 : 0), 0, 1.2, X); g.restore(); }); document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#bp').screenshot({path:__dirname + '/sugar-bounce.png'}); await p.evaluate('document.getElementById("bp").remove()');
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();
var r;

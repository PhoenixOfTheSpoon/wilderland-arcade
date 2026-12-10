// 29w: Sugar Siege yellow duck troops (Duck Pond) and the Gold Candy Palace (sugar-duck.js). Picture: sugar-duck.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), D = window.WLSugar.duck, X = window.WLSugar.X, PL = window.WLSugar.place; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r;
 ok('the duck file loaded; Duck Pond (from level 2) and Gold Candy Palace (from level 3) are buildings', await S('return !!(D && X.BT.duck && X.BT.duck.bar == "d" && X.BT.duck.from == 2 && X.BT.palace && X.BT.palace.from == 3 && window.WLSugar.artFn.duck && window.WLSugar.artFn.palace)'));
 r = await S(`d.SV.done[1] = d.SV.done[2] = {s:1, d:'normal'}; d.startLevel(3, 'normal'); X.R.coins = 99999; const TS = X.TS, kx = Math.floor(X.KEEP().x/TS), ky = Math.floor(X.KEEP().y/TS); const got = []; for (let rad = 4; rad < 16 && got.length < 3; rad++) for (let dy = -rad; dy <= rad && got.length < 3; dy++) for (let dx = -rad; dx <= rad && got.length < 3; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != rad) continue; if (PL.canPlace(X, kx + dx, ky + dy)) { const i = PL.add(X, kx + dx, ky + dy); if (i >= 0) got.push(i); } } window.__s = got; return got.length;`);
 ok('(three free places)', r == 3, r);
 r = await S(`d.build(__s[0], 'duck'); const ds = X.troops.filter(q => q.home == __s[0]); return {n:ds.length, names:ds.map(q => q.ty.n), duck:ds.every(q => q.ty.duck), hp:ds[0] && ds[0].max};`);
 ok('a Duck Pond sends out 2 Ducklings', r.n == 2 && r.names.every(n => n == 'Duckling') && r.duck, r);
 r = await S(`const i = __s[0]; d.upgrade(i); d.upgrade(i); const ds = X.troops.filter(q => q.home == i); return {lv:X.R.spots[i].lv, n:ds.length, name:ds[0] && ds[0].ty.n};`);
 ok('upgraded to level 3: three Mallard Marchers', r.lv == 3 && r.n == 3 && r.name == 'Mallard Marcher', r);
 r = await S(`const i = __s[0]; d.upgrade(i, 0); const ds = X.troops.filter(q => q.home == i); return {n:ds.length, name:ds[0] && ds[0].ty.n, kb:ds[0] && ds[0].ty.kb};`); ok('the Golden Duck Knights branch: 4 knights that knock enemies back', r.n == 4 && r.name == 'Golden Duck Knight' && r.kb, r);
 // they fight
 r = await S(`d.startWave(); d.enemies.length = 0; const i = __s[0], rp = X.troops.find(q => q.home == i); d.spawnEnemy('kale', d.L.sp[0]); const e = d.enemies[0]; e.hp = e.max = 9999; e.freeze = 99; e.x = rp.x + 14; e.y = rp.y; const h = e.hp; for (let k = 0; k < 60; k++) { e.freeze = 99; d.update(.05); } return {h, now:e.hp};`);
 ok('the ducks fight an enemy at their rally point', r.now < r.h, r);
 // the palace
 const before = await S(`const q = X.troops.find(q => q.home == __s[0]); return {hp:q.max, dmg:q.ty.dmg, gold:!!q.ty.gold};`);
 r = await S(`const c0 = X.R.coins; d.build(__s[1], 'palace'); d.update(.05); const q = X.troops.find(q => q.home == __s[0]); return {cost:c0 - X.R.coins, hp:q.max, dmg:q.ty.dmg, gold:!!q.ty.gold, full:D.full(X.R)};`);
 ok('building the Gold Candy Palace (300) makes the ducks golden and 30% stronger at once, and only 1 a level', r.cost == 300 && r.gold && Math.abs(r.dmg/before.dmg - 1.3) < .01 && r.hp > before.hp && r.full, {before, r});
 r = await S(`d.enemies.length = 0; const c0 = X.R.coins; const gs = X.R.spots.reduce((t, b) => t + (b && b.t == 'ginger' ? 1 : 0), 0); d.endWave(); return {phase:X.R.phase, paid:X.R.coins - c0, gs};`);
 ok('after a wave the palace pays coins (40 at level 1)', r.paid >= 40, r);
 r = await S(`d.breakB(__s[1]); d.update(.05); const q = X.troops.find(q => q.home == __s[0]); return {gold:!!(q && q.ty.gold)};`); ok('if the palace is knocked down the ducks are plain yellow again', !r.gold, r);
 r = await S(`const b = X.R.spots[__s[1]]; b.rub = 0; b.hp = 100; b.br = 1; d.update(.05); const q = X.troops.find(q => q.home == __s[0]); return {k:D.boostX(X), gold:!!q.ty.gold};`); ok('Duck Throne: ducks 60% stronger', Math.abs(r.k - 1.6) < .01 && r.gold, r);
 // picture
 await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, cv = document.createElement('canvas'), Z = 3; cv.id = 'dp'; cv.width = 9*60*Z; cv.height = 90*Z; const g = cv.getContext('2d'); g.fillStyle = '#e4f4d0'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Z, Z);
   [[1, null], [3, 0], [3, 1]].forEach(([lv, br], i) => { g.save(); g.translate(30 + i*60, 78); SS.artFn.duck(g, {lv, br}, lv + (br != null ? 1 : 0), 0, 1, X); g.restore(); });
   [[1, null], [3, 0], [3, 1]].forEach(([lv, br], i) => { g.save(); g.translate(210 + i*70, 78); SS.artFn.palace(g, {lv, br}, lv + (br != null ? 1 : 0), 0, 1, X); g.restore(); });
   ['Duckling', 'Mallard Marcher', 'Golden Duck Knight', 'Bath Duck Brigade'].forEach((n, i) => SS.duck.drawTroop(g, {ty:{n, gold:i == 2}, walk:0, slot:i}, 440 + i*24, 60, 0, 1, X)); document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#dp').screenshot({path:__dirname + '/sugar-duck.png'}); await p.evaluate('document.getElementById("dp").remove()');
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();

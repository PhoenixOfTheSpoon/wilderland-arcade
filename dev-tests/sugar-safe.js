// 29s: Sugar Siege safe zones (sugar-safe.js): a ring at the Keep and the Safe Gazebo (1 a level). 8 s safe, then 20 s rest. Picture: sugar-safe.png.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(5000); await p.evaluate('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(), Z = window.WLSugar.safe, X = window.WLSugar.X, PL = window.WLSugar.place; if (window.WLSugar.pw) window.WLSugar.pw.chance = 0; ' + s + ' })()');
 let r;
 ok('the safe zone file loaded, and the Safe Gazebo is a building', await S('return !!(Z && Z.tick && X.BT.gazebo && window.WLSugar.artFn.gazebo)'));
 await S(`d.startLevel(1, 'normal'); d.startWave(); d.enemies.length = 0; Z._dbg.reset();`);
 r = await S('const z = Z.zones(X); return z.length == 1 && z[0].keep ? {x:Math.round(z[0].x), y:Math.round(z[0].y), r:z[0].r} : z;'); ok('there is always a ring at the Keep, where the hero starts', r && r.r == 34, r);
 r = await S(`const z = Z.zones(X)[0], H = X.hero; H.x = z.x + 200; H.y = z.y; d.update(.05); const before = Z.on; H.x = z.x; H.y = z.y; d.update(.05); return {before, on:Z.on};`); ok('stepping into the ring in a wave starts 8 s of safety', r.before == 0 && r.on > 7.8, r);
 r = await S(`const H = X.hero, h0 = H.hp; H.inv = 0; d.hurtHero(1); return {h0, hp:H.hp};`); ok('inside a working ring the hero cannot be hurt', r.hp == r.h0, r);
 r = await S(`const z = Z.zones(X)[0]; d.spawnEnemy('foot', d.L.sp[0]); const e = window.__e = d.enemies[d.enemies.length - 1]; e.hp = e.max = 99999; e.x = z.x + z.r + 12; e.y = z.y; e.bully = 0; let inside = 0; for (let i = 0; i < 40; i++) { d.update(.05); if (Math.hypot(e.x - z.x, e.y - z.y) < z.r - 1) inside = 1; } return {inside, d:Math.round(Math.hypot(e.x - z.x, e.y - z.y))};`);
 ok('enemies cannot walk into a working ring', !r.inside, r);
 r = await S(`d.enemies.forEach(e => { e.hp = e.max = 9999; }); const e = window.__e, h = e.hp, H = X.hero; for (let i = 0; i < 20; i++) d.update(.05); return {h, now:e.hp, hd:Math.round(Math.hypot(H.x - e.x, H.y - e.y)), dead:H.dead, cd:H.cd, ex:Math.round(e.x), hx:Math.round(H.x), n:d.enemies.length, shots:X.shots.length};`); ok('the hero can still attack from inside', r.now < r.h, r);
 r = await S(`d.enemies.length = 0; const H = X.hero, z = Z.zones(X)[0]; Z._dbg.reset(); H.x = z.x + 200; d.update(.05); H.hp = 1; H.regen = -999; H.x = z.x; H.y = z.y; let t2 = -1; for (let i = 0; i < 60; i++) { H.regen = -999; d.update(.05); if (H.hp > 1) { t2 = i*.05; break; } } return t2;`);
 ok('the hero heals inside (a heart every 2 s)', r > 1.8 && r < 2.3, r);
 r = await S(`for (let i = 0; i < 140; i++) d.update(.05); const a = {on:Z.on, rest:Z.rest}; const H = X.hero, h0 = H.hp; H.inv = 0; d.hurtHero(1); return {...a, hurt:H.hp < h0};`); ok('after 8 s it rests for 20 s, and the hero can be hurt again', r.on == 0 && r.rest > 19 && r.hurt, r);
 r = await S(`const z = Z.zones(X)[0], H = X.hero; H.x = z.x + 200; d.update(.05); H.x = z.x; H.y = z.y; d.update(.05); const a = Z.on; for (let i = 0; i < 400; i++) d.update(.05); H.x = z.x + 200; d.update(.05); H.x = z.x; d.update(.05); return {during:a, after:Z.on};`);
 ok('it will not start while resting, and works again once the rest is over', r.during == 0 && r.after > 7.8, r);
 r = await S(`Z._dbg.reset(); X.R.phase = 'build'; const z = Z.zones(X)[0], H = X.hero; H.x = z.x; H.y = z.y; d.update(.05); const on = Z.on; X.R.phase = 'wave'; return on;`); ok('it does not start between waves (nothing to be safe from)', r == 0, r);
 // the Safe Gazebo
 r = await S(`Z._dbg.reset(); X.R.coins = 9999; const TS = X.TS, kx = Math.floor(X.KEEP().x/TS), ky = Math.floor(X.KEEP().y/TS); let at = -1; for (let rad = 5; rad < 14 && at < 0; rad++) for (let dy = -rad; dy <= rad && at < 0; dy++) for (let dx = -rad; dx <= rad && at < 0; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) != rad) continue; if (PL.canPlace(X, kx + dx, ky + dy)) at = PL.add(X, kx + dx, ky + dy); }
   const c0 = X.R.coins; d.build(at, 'gazebo'); window.__g = at; return {at, cost:c0 - X.R.coins, full:Z.full(X.R), zones:Z.zones(X).length};`);
 ok('the Safe Gazebo costs 90, gives a second ring, and only 1 a level', r.cost == 90 && r.full && r.zones == 2, r);
 r = await S(`const b = X.R.spots[__g]; b.lv = 3; b.br = 0; const big = Z.zones(X)[1].r; b.br = 1; const t1 = Z.txt(b); b.br = null; b.lv = 1; return {big, t1};`); ok('Grand Gazebo has a much bigger ring; Healing Gazebo heals every 1 s', r.big > 55 && /every 1 s/.test(r.t1), r);
 r = await S(`const z = Z.zones(X)[1], H = X.hero; H.x = z.x + 300; H.y = z.y; d.update(.05); H.x = z.x; H.y = z.y; d.update(.05); return Z.on;`); ok('stepping into the gazebo ring starts the safety too', r > 7.8, r);
 // picture: the ring working, and the gazebo
 await S(`const z = Z.zones(X)[1], H = X.hero; H.x = z.x; H.y = z.y;`); await p.waitForTimeout(400);
 await p.evaluate(() => { const SS = window.WLSugar, X = SS.X, cv = document.createElement('canvas'), Zm = 3; cv.id = 'gp'; cv.width = 4*70*Zm; cv.height = 80*Zm; const g = cv.getContext('2d'); g.fillStyle = '#e4f4d0'; g.fillRect(0, 0, cv.width, cv.height); g.scale(Zm, Zm);
   [[1, null], [3, null], [3, 0], [3, 1, 1]].forEach(([lv, br, l5], i) => { g.save(); g.translate(35 + i*70, 70); SS.artFn.gazebo(g, {lv, br, l5}, lv + (br != null ? 1 : 0), 0, 1, X); g.restore(); }); document.body.append(cv); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + cv.width/2 + 'px'; });
 await p.locator('#gp').screenshot({path:__dirname + '/sugar-safe.png'}); await p.evaluate('document.getElementById("gp").remove()');
 await p.screenshot({path:__dirname + '/sugar-safe-game.png'});
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();

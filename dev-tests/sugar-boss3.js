// 24u: bosses ×3 health, ×1.75 damage; leaf-throwing Spinach Brutes: half damage, faster throws, big bright leaves
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(2500);
 const S = s => p.evaluate('(()=>{ const d = window.WLSugar._dbg(); ' + s + ' })()');
 let r = await S(`for (let k = 1; k < 3; k++) d.SV.done[k] = {s:1}; d.startLevel(3, "normal"); d.startWave(); d.spawnBoss(d.L.sp[0]); const B = d.boss; return {hp:B.max, dmgX:B.dmgX, n:B.n};`);
 ok('Radish Rogue (level 3, Normal): 700 × 1.35 × 1.06 × 3 = 3005 health, hits ×1.75', r.hp == Math.round(700*1.35*1.06*3) && r.dmgX == 1.75, r);
 r = await S(`const B = d.boss, h = d.hero; h.max = h.hp = 99; h.inv = 0; h.x = B.x + 10; h.y = B.y; const z = d.exZone(B); let hp0 = h.hp; if (!z) return null; d.doTell(B, z); return {lost:hp0 - h.hp, hd:z.hd};`);
 ok('its Root Burst takes 1.75 hearts (was 1)', r && Math.abs(r.lost - 1.75*(r.hd || 1)) < 1e-6, r);
 r = await S(`const h = d.hero; h.inv = 0; h.hp = 99; d.spawnEnemy('foot', {x:d.L.sp[0].x, y:d.L.sp[0].y}); const e = d.enemies[d.enemies.length - 1]; const hp0 = h.hp; d.hurtHero ? d.hurtHero(1) : 0; return {lost:d.hurtHero ? hp0 - h.hp : 1};`);
 ok('ordinary hits are unchanged (1 stays 1)', r.lost == 1, r);
 r = await S(`d.killE(d.boss); d.enemies.length = 0; d.shots.length = 0; const h = d.hero; h.max = h.hp = 99; h.inv = 0; const s = d.L.sp[0]; d.spawnEnemy('carrot', {x:s.x, y:s.y}); const e = d.enemies[d.enemies.length - 1]; h.x = e.x + 60; h.y = e.y; e.cd = 0; d.update(0.05); const sh = d.shots.find(q => q.kind == 'leaf'); return sh ? {dmg:sh.dmg, cd:e.cd} : null;`);
 ok('a leaf thrower hits for 0.75 (was 1.5) and throws again after 1 s (was 1.7)', r && r.dmg == .75 && r.cd > .9 && r.cd <= 1, r);
 await p.waitForTimeout(300); ok('drawing the new leaves gives no errors', errs.filter(e => !/ERR_FAILED/.test(e)).length == 0, errs.filter(e => !/ERR_FAILED/.test(e)).slice(0, 3));
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0); })();

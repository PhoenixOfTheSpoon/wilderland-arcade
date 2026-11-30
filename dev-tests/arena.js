// 16v: boss arena wall + only the boss's own minions inside
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const far = await D(`const P = wm.dbg().p3; d.foes().length = 0; d.spawnBoss('grumble'); const B = d.bossNow(); B.max = B.hp = 1e7; d.p.x = B.hx; d.p.y = B.hy + 200;
   P.spawnFoe('pup', B.hx + 150, B.hy + 150); P.spawnFoe('pup', B.hx - 900, B.hy); const pre = d.foes().slice(); pre.forEach(f => { f.bt = -5; });   // two wanderers from before the fight
   for (let i = 0; i < 4; i++) d.update(.05); P.spawnFoe('pup', B.hx - 120, B.hy + 120); const mine = d.foes()[d.foes().length - 1]; for (let i = 0; i < 4; i++) d.update(.05);
   return {inside:pre[0].dead ? 'gone' : 'still', outside:pre[1].dead ? 'gone' : 'still', minion:mine.dead ? 'gone' : 'still'}`);
 ok('a wandering monster inside the arena is removed when the fight starts', far.inside == 'gone', far); ok('monsters far away are left alone', far.outside == 'still'); ok('minions spawned during the fight stay', far.minion == 'still');
 const wall = await D(`const B = d.bossNow(), K = wm.dbg().p3.keysObj(); d.p.x = B.hx; d.p.y = B.hy + 540; K.ArrowDown = true; for (let i = 0; i < 60; i++) d.update(.05); K.ArrowDown = false; return Math.round(Math.hypot(d.p.x - B.hx, d.p.y - B.hy))`);
 ok('you cannot walk out of the arena (stopped at the wall, 600 px)', wall <= 601 && wall > 520, wall);
 await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/arena-wall.png'});
 const tp = await D(`const B = d.bossNow(); d.p.x = B.hx + 3000; d.p.y = B.hy; d.update(.05); return Math.round(Math.hypot(d.p.x - B.hx, d.p.y - B.hy))`); ok('fast travel / respawn far away is not dragged back', tp > 2900, tp);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

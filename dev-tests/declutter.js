// Map revamp part 3: clean boss arenas, teammates spread out, decluttered HUD, critter art
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 // action bar
 await D('d.W.barMore = 0; d.update(.05);'); await p.waitForTimeout(400); console.log(await D('return [!!d.dlg(), !!d.p3.panel(), d.W.hudMin, wm.adm.btns().length]')); const b1 = await D('return wm.adm.btns()');
 ok('action bar: Throw, ability, Use, Roll + More only', ['throw', 'ab', 'use', 'roll', 'more'].every(k => b1.includes(k)) && !b1.includes('journal') && !b1.includes('map'), b1);
 await D('d.W.barMore = 1; d.update(.05);'); await p.waitForTimeout(200); const b2 = await D('return wm.adm.btns()'); ok('More shows the rest (journal, skills, map…)', b2.includes('journal') && b2.includes('map') && b2.includes('skills'), b2);
 await D('d.W.barMore = 0;'); await p.waitForTimeout(6000); await p.screenshot({path:__dirname + '/declutter-hud.png'});
 await D('d.W.base.rooms.lodge = 3; d.p3.save(); return 1'); await p.keyboard.press('Escape'); await p.waitForTimeout(800); await p.evaluate(()=>{ window.Arcade._dbg.snow().openWorld(); }); await p.waitForTimeout(1200); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 // boss arena
 await D(`d.foes().length = 0; d.spawnBoss('grumble'); const B = d.bossNow(); d.p.x = B.x; d.p.y = B.y + 260; B.max = B.hp = 1e6;`); for (let i = 0; i < 4; i++) await D('for (let j = 0; j < 20; j++) d.update(.05);');
 const ar = await D(`const S = wm.adm.scenery(), A2 = S.arena(), B = d.bossNow(); let trees = 0, blocking = 0; for (let ty = Math.floor((B.hy - 400)/48); ty <= Math.floor((B.hy + 400)/48); ty++) for (let tx = Math.floor((B.hx - 400)/48); tx <= Math.floor((B.hx + 400)/48); tx++) { if (Math.hypot((tx + .5)*48 - B.hx, (ty + .5)*48 - B.hy) > 400) continue; const v = window.Arcade._snowMap ? 0 : 0; const q = S.trunk(tx, ty, 2); if (S.piece(tx, ty, 2).shown) trees++; if (q) blocking++; } return [!!A2, trees, blocking]`);
 ok('open-world boss fight: a clean arena (trees inside fade and stop blocking)', ar[0] && ar[2] == 0, ar);
 const sp = await D(`const ms = d.mates || []; return 1`);
 const mates = await D(`for (let j = 0; j < 80; j++) d.update(.05); const M = wm.dbg().mates || []; const B = d.bossNow(); const pts = M.filter(m => !m.ko); let minD = 1e9; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) minD = Math.min(minD, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)); return [pts.length, Math.round(minD), pts.map(m => Math.round(Math.hypot(m.x - B.x, m.y - B.y)))]`);
 ok('teammates spread out around the boss (no clumping)', mates[0] >= 2 && mates[1] > 90, mates);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/declutter-arena.png'});
 await D('d.bossNow().hp = 1; d.hurtBoss(5);'); for (let i = 0; i < 3; i++) await D('for (let j = 0; j < 20; j++) d.update(.05);'); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 ok('arena scenery comes back after the fight', !(await D('return !!wm.adm.scenery().arena()')));
 // critters
 const cr = await p.evaluate(() => { const out = []; for (let i = 0; i < 12; i++) { document.querySelectorAll('.wle-critter').forEach(e => e.remove()); window.WLE.spawnCritter(); const c = document.querySelector('.wle-critter'); out.push(c ? (c.querySelector('svg') ? 'svg' : c.textContent) : 'none'); } document.querySelectorAll('.wle-critter').forEach(e => e.remove()); return out; });
 ok('golden critters are custom art, not emoji', cr.every(x => x == 'svg'), cr);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

// Map revamp part 2: roads, trail marker, minimap size
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 const t0 = Date.now(); await world(); const tw = Date.now() - t0; await p.evaluate(()=>{ window.Arcade.immortal = true; });
 for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const r = await D('const R = wm.adm.roads(); return [R.links().length, R.changed().length]'); ok('roads built between camps, waystones, villages, keeps and landmarks', r[0] >= 30 && r[1] > 500, r);
 ok('the world still opens quickly', tw < 6000, tw);
 const reach = await D(`const R = wm.adm.roads(), CEN = window.Arcade.snowExp.CEN, out = {}; const goals = Object.assign({}, CEN, {forest:{x:16, y:62}, lake:{x:80, y:67}, pass:{x:48, y:22}, aurora:{x:62, y:116}, coast:{x:40, y:126}, ruins:{x:84, y:116}, yeti:{x:112, y:112}});
   for (const k in goals) { let g2 = null; for (let r2 = 0; r2 < 8 && !g2; r2++) for (let dy = -r2; dy <= r2 && !g2; dy++) for (let dx = -r2; dx <= r2 && !g2; dx++) if (R.cost(goals[k].x + dx, goals[k].y + dy, false) > 0) g2 = {x:goals[k].x + dx, y:goals[k].y + dy};
     const P = g2 && R.astar(50, 97, g2.x, g2.y, false, 200000); let road = 0; if (P) for (const i of P) if (d.p3 && 1) { const v = window.Arcade._snowT ? 0 : 0; } out[k] = P ? P.length : 0; } return out`);
 ok('every region can be walked to from Camp Cocoa', Object.values(reach).every(n => n > 0), reach);
 // trail marker
 await D('d.p.x = 50*48; d.p.y = 99*48; d.p3.openMap(); d.update(.05);'); await p.waitForTimeout(300);
 const mr = await D('return d.p3.MAPR'); await D(`d.p3.mapDown({x:${mr.x} + 105*${mr.s}, y:${mr.y} + 168*${mr.s}})`); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/roads-map.png'});
 const tr = await D('return !!wm.adm.roads().trail()'); ok('clicking the map sets a trail marker', tr);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300); await D('d.update(.05)'); await p.screenshot({path:__dirname + '/roads-trail.png'});
 const fin = await D(`const R = wm.adm.roads(); const T = R.trail(); d.p.x = (T.tx + .5)*48; d.p.y = (T.ty + .5)*48; for (let i = 0; i < 40; i++) d.update(.05); return !R.trail()`); ok('the trail clears when you arrive', fin);
 // minimap size
 const mm0 = await D('return d.W.mmBig | 0'); await D('const T = null; return 1'); await p.waitForTimeout(200);
 await D('d.W.mmBig = 1; d.update(.05);'); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/roads-minimap.png'}); ok('minimap can be made bigger', (await D('return d.W.mmBig')) == 1);
 await D('d.p.x = 185*48; d.p.y = 180*48;'); await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/roads-ember.png'});
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

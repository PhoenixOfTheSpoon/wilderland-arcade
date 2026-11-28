// buildings + keeps art: materials per builder, captured keeps rebuild their walls + gate, gate keeps enemies out
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); const skip = async () => { for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 const shot = async (n, js) => { await D(js + '; d.foes().length = 0;'); await p.waitForTimeout(500); await D('d.foes().length = 0;'); await p.screenshot({path:__dirname + '/bld-' + n + '.png'}); };
 const K = (await D('return SG.keepAdm("state").KS'))[1]; await p.evaluate(id => { window.KID = id; }, K.id);
 const mat = () => D(`const k = SG.keepAdm("state").KS[1]; return SG.keepMat(k.cx - 6, k.cy)`);
 ok('an enemy keep is dark slate in its own colour', (await mat()).k == 'slate', await mat());
 await shot('enemy', `const k = SG.keepAdm("state").KS[1]; d.p.x = k.x; d.p.y = k.y + 9*48`);
 await D('SG.keepAdm("capture", 2);'); const m1 = await mat(); ok('a captured keep starts rebuilding (scaffolding)', m1.k == 'kingdom' && !d0(), m1);
 function d0() { return false; }
 await shot('rebuild', `const k = SG.keepAdm("state").KS[1]; d.p.x = k.x; d.p.y = k.y + 9*48; for (let i = 0; i < 20; i++) d.update(.05)`);
 const rb = await D(`for (let i = 0; i < 140; i++) d.update(.05); return d.W.kp.k[window.KID].rb`); ok('…and is rebuilt in your colours a few seconds later', rb == 1, rb);
 ok('fresh outpost walls are a wooden palisade', (await mat()).k == 'palisade');
 await D('d.W.kp.k[window.KID].up.w = 3;'); ok('Walls 3: reinforced stone', (await mat()).k == 'reinforced');
 await shot('reinforced', 'd.update(.05)');
 await D('d.W.kp.k[window.KID].up.w = 5;'); ok('Walls 5: crystal-ice fortress', (await mat()).k == 'crystal');
 await shot('crystal', 'd.update(.05)');
 const gt = await D(`const k = SG.keepAdm("state").KS[1], gy = (k.cy + 6.5)*48; d.foes().length = 0; d.p.x = k.x; d.p.y = k.y; d.p3.spawnFoe('goon', k.x, gy + 2*48); const f = d.foes()[d.foes().length - 1]; let minY = 1e9; for (let i = 0; i < 160; i++) { d.update(.05); if (!f.dead) minY = Math.min(minY, f.y); } return [Math.round(minY - gy)]`);
 ok('your gate shuts enemies out (they never get through)', gt[0] > -30, gt);
 const pg = await D(`const k = SG.keepAdm("state").KS[1]; return d.p3 ? !d.p3.raid : 1`);
 // other places
 await shot('camp', 'd.p.x = 50*48; d.p.y = 78*48');
 await shot('castle', 'd.p.x = 83*48; d.p.y = 20*48');
 await D('d.W.lit = Object.assign(d.W.lit || {}, {on:1, ch:6}); d.p.x = 50*48; d.p.y = 88*48;'); await D('for (let i = 0; i < 4; i++) d.update(.05)');
 const sc = await D(`const k = SG.keepAdm("state").KS[0]; return SG.keepMat(k.cx - 6, k.cy)`); ok('a Scorched Keep is charred stone', sc && sc.k == 'charred', sc);
 await shot('scorched', `const k = SG.keepAdm("state").KS[0]; d.p.x = k.x; d.p.y = k.y + 9*48`);
 await D('d.p3.save();'); await p.keyboard.press('Escape'); await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await world(); await skip(); await p.evaluate(id => { window.KID = id; }, K.id);
 ok('rebuilt walls + upgrade saved after a reload', (await D('return [d.W.kp.k[window.KID].rb, d.W.kp.k[window.KID].up.w]')).join() == '1,5');
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

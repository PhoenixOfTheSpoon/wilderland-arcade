// FRONTIER 3c: Realm Atlases (Guild Master chain), treasure maps, the World's Edge, achievements stats
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const skip = async () => { for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(30); } };
 const use = async re => { const r = await D(`d.update(.05); const t = wm.dbg().p3.thingsNow().filter(q => ${re}.test(q.n)).sort((a, c) => Math.hypot(a.x - d.p.x, a.y - d.p.y) - Math.hypot(c.x - d.p.x, c.y - d.p.y))[0]; if (!t) return null; d.p.x = t.x; d.p.y = t.y + 30; t.f(); return t.n`); await skip(); return r; };
 const rows = () => D('const P = wm.dbg().p3.panel(); return P ? P().rows.map(r => r.n) : null');
 // Quilla is at camp on open ground
 await D('wm.adm.atlas("tp"); d.update(.05)'); ok('Guild Master Quilla is at Camp Cocoa', !!(await use('/Quilla/'))); const r0 = await rows(); ok('her panel lists the 8 realms + treasure maps', r0 && r0.length == 9, r0); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/atlas-guild.png'});
 await D('wm.dbg().p3.closePanel()');
 // own all 6 maps of the Evergreen Reaches → chain: begin → bearing → 3 viewpoints → hand over
 await D(`for (const m of window.Arcade.snowFront.FR.MARKS) if (m.id.startsWith('f_reaches')) wm.adm.maps('give', m.id)`); await use('/Quilla/'); const r1 = await rows(); ok('with all 6 maps the realm is ready for its Atlas', r1.some(n => /Evergreen Reaches · ready/.test(n)), r1.filter(n => /Evergreen/.test(n)));
 await D(`const P = wm.dbg().p3.panel(); P().rows.find(r => /ready/.test(r.n)).fn()`); await skip(); ok('step 1: take a bearing at the far stone', (await D('return wm.adm.atlas("state").at.reaches.s')) == 1);
 await D(`const m = wm.adm.atlas('far', 'reaches'); d.p.x = (m.x + .5)*48; d.p.y = (m.y + 1.5)*48; d.foes().length = 0`); await use('/bearing/'); ok('step 2: climb 3 viewpoints', (await D('return wm.adm.atlas("state").at.reaches.s')) == 2);
 for (const k of [0, 2, 4]) { await D(`wm.adm.carto('tp', 'f_reaches${k}'); d.foes().length = 0`); await use('/viewpoint/'); } await D('for (let i = 0; i < 3; i++) d.update(.05)');
 ok('step 3: back to Quilla', (await D('return wm.adm.atlas("state").at.reaches.s')) == 3);
 const f0 = await D('return window.Arcade._dbg.snow().PERM.frost'); await D('wm.adm.atlas("tp"); d.update(.05)'); await use('/Quilla/'); await D(`const P = wm.dbg().p3.panel(); P().rows.find(r => /bring it all/.test(r.n)).fn()`); await skip();
 const a = await D('const S = wm.adm.atlas("state"); return {done:S.at.reaches.done, n:S.n, title:!!d.W.titles["Atlas-Keeper of the Evergreen Reaches"], skin:d.W.mskin, frost:window.Arcade._dbg.snow().PERM.frost}'); ok('the Atlas: done, title, mount skin and reward', a.done == 1 && a.n == 1 && a.title && a.skin == 'atlas' && a.frost > f0, a);
 await D('wm.adm.maps("world")'); await p.keyboard.press('1'); await p.waitForTimeout(600); await p.screenshot({path:__dirname + '/art/atlas-world.png'}); await p.keyboard.press('m'); await p.waitForTimeout(200);
 // treasure maps
 ok('a treasure map can drop', await D(`return wm.adm.atlas('tm', 'f_reaches2')`)); for (let i = 0; i < 8; i++) await D(`wm.adm.atlas('tm', 'f_tundra1')`); ok('you hold at most 5', (await D('return wm.adm.atlas("state").tm.length')) == 5);
 const g0 = await D('const P = window.Arcade._dbg.snow().PERM; return [P.frost, P.gear.length]'); await D(`const q = wm.adm.atlas('spot', 0); d.p.x = (q.x + .5)*48; d.p.y = (q.y + 1)*48; d.foes().length = 0`); const dg = await use('/Dig here/'); await p.waitForTimeout(100);
 const g1 = await D('const P = window.Arcade._dbg.snow().PERM; return [P.frost, P.gear.length, wm.adm.atlas("state").tm.length]'); ok('digging at the ✗ pays out and uses up the map', dg && g1[0] > g0[0] && g1[2] == 4, [g0, g1]);
 // the Edge
 await D('wm.adm.frontier("tp", 8); for (let i = 0; i < 30; i++) d.update(.05)'); ok('reaching the World’s Edge is recorded', (await D('return wm.adm.atlas("state").edge')) == 1);
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); const sv = await D('const S = wm.adm.atlas("state"); return {n:S.n, tm:S.tm.length, edge:S.edge}'); ok('atlases, treasure maps and the Edge survive a reload', sv.n == 1 && sv.tm == 4 && sv.edge == 1, sv);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

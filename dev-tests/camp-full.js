// CAMP COCOA BIG, part 5: every base level × every room level, the admin layout view, the level-12 preview, teleports
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1; d.W.base = d.W.base || {}; d.W.base.rooms = d.W.base.rooms || {}; d.p.x = 50*48; d.p.y = 88*48');
 const clean = () => p.evaluate(() => document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(e => e.remove()));
 const save0 = await D('return JSON.stringify(d.W.base)');
 const res = await D(`const C = window.Arcade.snowCastle, ids = Object.keys(C.PLOTS), bad = []; let n = 0;
   for (let tier = 0; tier < 12; tier++) for (let lv = 0; lv <= 12; lv++) { d.W.base.tier = tier; for (const id of ids) d.W.base.rooms[id] = lv; d.p.x = 50*48; d.p.y = 88*48; d.foes().length = 0; d.update(.05); n++;
     const bx = wm.adm.campdir('boxes'); if (bx.bad.length || bx.spots.length) bad.push([tier, lv, bx.bad.slice(0, 3), bx.spots.slice(0, 3)]);
     for (const q of wm.adm.campdir('state').places) { if (!q[3]) continue; wm.adm.campdir('pick', q[0]); if (wm.adm.campdir('state').path < 2) bad.push([tier, lv, 'no way to', q[0]]); wm.adm.campdir('stop'); }
     const built = wm.adm.campdir('state').places.filter(q => q[3]).length; if (built != (lv ? 21 : 0)) bad.push([tier, lv, 'built', built]); }
   return {n, bad:bad.slice(0, 5), nb:bad.length}`);
 ok('all 156 combinations (base level 1-12 × room level 0-12): no plot, building, sign or interact spot overlaps, and every door is reachable from the fire', res.n == 156 && res.nb == 0, res);
 // draw a frame at a few of them (catches drawing errors)
 for (const [tier, lv] of [[0, 0], [0, 1], [5, 6], [11, 12]]) { await D(`d.W.base.tier = ${tier}; for (const id in window.Arcade.snowCastle.PLOTS) d.W.base.rooms[id] = ${lv}`); for (const [x, y] of [[44, 66], [34, 88], [48, 100], [73, 94]]) { await D(`d.p.x = ${x}*48; d.p.y = ${y}*48; d.foes().length = 0; for (let i = 0; i < 6; i++) d.update(.05)`); await p.waitForTimeout(120); } }
 ok('drawing the camp at levels 0, 1, 6 and 12 raises no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 2));
 // the level-12 preview is drawing only
 await D(`d.W.base.tier = 2; for (const id in window.Arcade.snowCastle.PLOTS) d.W.base.rooms[id] = 1; d.W.base.rooms.vault = 0; d.p.x = 44*48; d.p.y = 66*48; for (let i = 0; i < 6; i++) d.update(.05)`); const before = await D('return JSON.stringify(d.W.base)');
 await clean(); await p.waitForTimeout(200); await p.screenshot({path:'dev-tests/art/camp-full-real.png'});
 await D('wm.adm.campdir("preview"); wm.adm.campdir("layout"); for (let i = 0; i < 6; i++) d.update(.05)'); await p.waitForTimeout(300); await clean(); await p.screenshot({path:'dev-tests/art/camp-full-preview-layout.png'});
 const after = await D('wm.dbg().p3.save(); return [JSON.stringify(d.W.base), wm.adm.campdir("state").places.filter(q => q[3]).length]'); ok('the level-12 preview changes nothing in the save (rooms, base level, built list)', after[0] == before && after[1] == 20, after[1]);
 await D('wm.adm.campdir("preview"); wm.adm.campdir("layout")');
 // admin teleport panel reaches an unbuilt plot too
 const tp = await D(`wm.adm.campdir('tp'); const P = d.p3.panel(), o = typeof P == 'function' ? P() : P, r = o.rows.find(q => /Vault/.test(q.n)); r.fn(); const sp = window.Arcade.snowCastle.SPOTS.vault; return {rows:o.rows.length, at:Math.hypot(d.p.x - (sp[0] + .5)*48, d.p.y - (sp[1] + 1.5)*48) < 8}`); ok('admin teleport lists all 21 plots and reaches an unbuilt one', tp.rows == 21 && tp.at, tp);
 // respawn point and the fire are still open camp ground
 const rs = await D('return [d.tileAt(44, 92), d.tileAt(50, 86), d.tileAt(46, 84), d.tileAt(50, 82), d.p3.camp().nearWard(44.5*48, 92*48, 0)]'); ok('the respawn point, the fire, Old Pip and the throne are on open camp ground inside the walls', rs.slice(0, 4).every(v => v == 11) && rs[4], rs);
 await D(`d.W.base = JSON.parse(${JSON.stringify(save0)})`);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

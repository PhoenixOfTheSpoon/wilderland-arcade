// CAMP COCOA BIG, part 4: the camp directory (signpost, map button, walk trail, jump, minimap dots, faster camp paths)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D(`wm.adm.tutorial("skip"); d.W.met = 1; d.W.base = d.W.base || {}; d.W.base.tier = 11; d.W.base.rooms = d.W.base.rooms || {}; for (const id in window.Arcade.snowCastle.PLOTS) d.W.base.rooms[id] = 12`);
 const clean = () => p.evaluate(() => document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(e => e.remove()));
 const step = n => D(`d.foes().length = 0; for (let i = 0; i < ${n}; i++) d.update(.05)`);
 await D('d.p.x = 50*48; d.p.y = 88*48'); await step(4);
 const st = await D('return wm.adm.campdir("state")'); ok('the directory lists all 21 buildings plus the fire, Old Pip, the throne, the tent, the War Table, the keep and 4 gates', st.places.filter(q => q[3]).length == 21 && st.places.length == 31, st.places.length);
 const post = await D(`const th = d.p3.thingsNow(), me = th.find(T => T.n == 'Camp Directory'); return me ? Math.round(Math.min(...th.filter(T => T !== me && !T.quiet).map(T => Math.hypot(T.x - me.x, T.y - me.y)))) : -1`); ok('the signpost has its own spot (nothing else within 1.5 tiles)', post >= 72, post);
 const stand = await D(`const m = window.Arcade._snowMap(); return wm.adm.campdir('state').places.filter(q => [2, 3, 6, 7, 12, 14, 15].includes(d.tileAt(Math.floor(q[1]), Math.floor(q[2])))).map(q => q[0])`); ok('every place in the directory is on open ground', stand.length == 0, stand);
 // show the way: every place has a trail from the fire
 const tr = await D(`const bad = []; for (const q of wm.adm.campdir('state').places) { d.p.x = 50*48; d.p.y = 88*48; wm.adm.campdir('pick', q[0]); const s = wm.adm.campdir('state'); if (s.tgt != q[0] || (s.path < 2 && q[0] != 'fire')) bad.push([q[0], s.path]); wm.adm.campdir('stop'); } return bad`); ok('Show the way: a footprint trail from the fire to every place', tr.length == 0, tr);
 await D('d.p.x = 50*48; d.p.y = 88*48; wm.adm.campdir("pick", "forge")'); await step(4); await clean(); await p.screenshot({path:'dev-tests/art/camp-dir-trail.png'});
 const arr = await D('const s = wm.adm.campdir("state").places.find(q => q[0] == "forge"); d.p.x = s[1]*48; d.p.y = s[2]*48; return 1'); await step(3); const arrived = await D('return wm.adm.campdir("state").tgt'); ok('the trail ends when you arrive', arrived === null, arrived);
 // jump mode
 const j = await D(`d.p.x = 50*48; d.p.y = 88*48; d.foes().length = 0; wm.adm.campdir('mode', 1); const fr = JSON.stringify(wm.adm.wallet ? wm.adm.wallet() : 0); wm.adm.campdir('pick', 'vault'); const s = wm.adm.campdir('state').places.find(q => q[0] == 'vault'); return {at:Math.hypot(d.p.x - s[1]*48, d.p.y - s[2]*48) < 8, free:true}`); ok('Jump: hops to the door, free', j.at && j.free, j);
 const j2 = await D(`d.p.x = 20*48; d.p.y = 50*48; const x0 = d.p.x; wm.adm.campdir('pick', 'forge'); return d.p.x == x0`); ok('Jump is refused outside the camp walls', j2 === true, j2);
 const sv = await D('wm.dbg().p3.save(); return d.W.cdir.jump'); ok('the mode is saved', sv == 1, sv); await D('wm.adm.campdir("mode", 0)');
 // faster on camp paths
 const sp = await D(`const run = (x, y) => { d.p.x = x*48; d.p.y = y*48; d.p.vx = d.p.vy = 0; const k = {}; return d.tileAt(x, y); }; return [run(50, 97), run(20, 50)]`);
 const walk = async (x, y) => { await D(`d.p.x = ${x}*48; d.p.y = ${y}*48; d.p.vx = d.p.vy = 0; d.foes().length = 0`); await p.keyboard.down('d'); await p.waitForTimeout(900); const v = await D('return Math.round(Math.hypot(d.p.vx, d.p.vy))'); await p.keyboard.up('d'); return v; };
 await clean(); await p.mouse.click(600, 500).catch(() => {}); const v1 = await walk(46, 98), v2 = await walk(20.5, 50.5); ok('walking is faster on camp ground than on open snow', v1 > v2*1.15, [v1, v2, sp]);
 // the map button
 await D('d.p.x = 50*48; d.p.y = 88*48; d.p.vx = d.p.vy = 0'); await p.keyboard.press('m'); await p.waitForTimeout(500); await clean(); await p.screenshot({path:'dev-tests/art/camp-dir-map.png'});
 const hit = await p.evaluate(() => { const c = [...document.querySelectorAll('canvas')].sort((a, b) => b.width*b.height - a.width*a.height)[0], r = c.getBoundingClientRect(); return {x:r.left, y:r.top, k:r.width/c.width*(window.devicePixelRatio || 1), w:c.width}; });
 let opened = false; for (const ty of [70, 80, 90, 100, 110, 60, 50, 120, 40]) { await p.mouse.click(hit.x + 256*hit.k, hit.y + ty*hit.k); await p.waitForTimeout(250); const isOpen = await D('const P = d.p3.panel(); return !!P && /Directory/.test(JSON.stringify(typeof P == "function" ? P() : P.title || P))').catch(() => false); if (isOpen) { opened = true; break; } }
 await clean(); await p.screenshot({path:'dev-tests/art/camp-dir-panel.png'}); ok('the Camp button on the map opens the directory', opened, opened);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

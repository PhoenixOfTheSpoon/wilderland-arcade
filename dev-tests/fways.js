// FRONTIER WAYSTONES: one beside every region stone; touch → travel from any waystone
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1; const PM = window.Arcade._dbg.snow().PERM; PM.bank = 1e9; PM.frost = 1e6');
 const H = `const T = () => { d.foes().length = 0; d.update(.02); return wm.dbg().p3.thingsNow(); }, MK = window.Arcade.snowFront.FR.MARKS;`;
 const sp = await D(`${H} let bad = 0, clash = 0; for (const m of MK) { const a = wm.adm.fways('tp', m.id), v = d.tileAt(Math.floor(a.x/48), Math.floor(a.y/48)); if (![0, 1, 4, 5, 10, 11, 12].includes(v)) bad++; wm.adm.carto('tp', m.id); if (Math.hypot(d.p.x - a.x, d.p.y - a.y) < 50 || Math.hypot((m.x + .5)*48 - a.x, (m.y + .5)*48 - a.y) < 40) clash++; } return [MK.length, bad, clash]`).catch(e => [0, e.message.slice(0, 120)]);
 ok('48 waystones, all on open ground, none on top of a cartographer', sp[0] == 48 && sp[1] == 0 && !sp[2], sp);
 const t1 = await D(`${H} wm.adm.fways('tp', 'f_reaches0'); const t = T().find(q => /Touch the waystone/.test(q.n)); t.f(); return [!!t, wm.adm.fways('list')]`); ok('touching a waystone adds it', t1[0] && t1[1].join() == 'f_reaches0', t1);
 await D(`${H} wm.adm.fways('tp', 'f_tundra3'); T().find(q => /Touch the waystone/.test(q.n)).f(); d.update(.05)`); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/fways.png'});
 const t2 = await D(`${H} const bank0 = window.Arcade._dbg.snow().PERM.bank; T().find(q => q.n == 'Travel' && Math.hypot(q.x - d.p.x, q.y - d.p.y) < 60).f(); const P = wm.dbg().p3.panel()(); const rows = P.rows.map(r => r.n); P.rows.find(r => /Needlewood/.test(r.n)).fn(); const a = wm.adm.fways('tp', 'f_reaches0'); return {rows, panel:!!wm.dbg().p3.panel(), paid:bank0 - window.Arcade._dbg.snow().PERM.bank}`);
 ok('Travel lists the Heartland map + the other touched waystones, and whisks you there', t2.rows.length == 2 && /Heartland/.test(t2.rows[0]) && /Needlewood/.test(t2.rows[1]) && !t2.panel, t2);
 const t3 = await D(`${H} d.p.x = 55.5*48; d.p.y = 84.5*48 + 30; const t = T().find(q => q.n == 'Travel' && Math.hypot(q.x - 55.5*48, q.y - 84.5*48) < 40); t.f(); const P = wm.dbg().p3.panel(); return P ? P().rows.map(r => r.n) : null`);
 ok('a Heartland waystone now offers the Frontier ones too', t3 && t3.length == 3 && t3.some(n => /Silent Tundra/.test(n)), t3);
 await D(`wm.dbg().p3.panel()().rows.find(r => /Tundra/.test(r.n)).fn()`); const far = await D(`const a = wm.adm.fways('tp', 'f_tundra3'); return true`); 
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); ok('touched waystones survive a reload', (await D('return wm.adm.fways("list").length')) == 2);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

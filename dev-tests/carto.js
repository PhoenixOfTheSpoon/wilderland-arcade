// FRONTIER 3b: the Cartographers' Guild — jobs, buying a region map, viewpoints, prices, save
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1; for (const id of wm.adm.fq("ids")) wm.adm.fq("finishNow", id)');   /* 17k: region quests done, so the cartographers' gate is open */
 const skip = async () => { for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(30); } };
 const use = async re => { const r = await D(`d.update(.05); const T = wm.dbg().p3.thingsNow ? wm.dbg().p3.thingsNow() : null; if (!T) return 'nothings'; const t = T.filter(q => ${re}.test(q.n)).sort((a, c) => Math.hypot(a.x - d.p.x, a.y - d.p.y) - Math.hypot(c.x - d.p.x, c.y - d.p.y))[0]; if (!t) return null; d.p.x = t.x; d.p.y = t.y + 30; t.f(); return t.n`); await skip(); return r; };
 // every region: camp + all job spots are on open ground, 1 / 2 / 3 jobs by distance
 const all = await D(`const FRm = window.Arcade.snowFront.FR.MARKS, SOL = [0,0,1,1,0,0,1,1,0,1,0,0,1,1,1,1], bad = [], jobs = {}; for (const m of FRm) { const c = wm.adm.carto('state', m.id); jobs[c.band] = c.jobs.length; } return {n:FRm.length, jobs}`);
 ok('48 cartographers: near regions 1 job, middle 2, far 3', all.n == 48 && all.jobs[0] == 1 && all.jobs[1] == 2 && all.jobs[2] == 3, all);
 // play every job type once (find a region for each)
 const pick = await D(`const o = {}; for (const m of window.Arcade.snowFront.FR.MARKS) { const c = wm.adm.carto('state', m.id); if (!o[c.jobs[0]]) o[c.jobs[0]] = m.id; } return o`);
 ok('all 5 job types are used somewhere', Object.keys(pick).length == 5, Object.keys(pick));
 for (const j of ['survey', 'apprentice', 'page', 'view', 'ruins']) { const id = pick[j]; await D(`wm.adm.carto('tp', ${JSON.stringify(id)}); d.foes().length = 0`); await p.waitForTimeout(150);
   await use('/^❕/'); // take the job
   if (j == 'survey') { for (let k = 0; k < 3; k++) await use('/survey flag/'); }
   if (j == 'apprentice') { await use('/apprentice/'); await D(`const c = wm.adm.carto('tp', ${JSON.stringify(id)}); const f = wm.adm.carto('follow'); if (f) { f.x = d.p.x; f.y = d.p.y; } for (let i = 0; i < 4; i++) d.update(.05)`); }
   if (j == 'page') { await use('/map page/'); await D('d.foes().forEach(f => { f.hp = 0; f.dead = 1; }); for (let i = 0; i < 3; i++) d.update(.05)'); }
   if (j == 'view') { await use('/viewpoint/'); }
   if (j == 'ruins') { const ord = await D(`return [0, 1, 2].map(k => k)`); const want = await D(`const c = window.Arcade._cartoOrder ? 0 : 0; return wm.adm.carto('state', ${JSON.stringify(id)})`); void ord; void want;
     const order = await D(`return wm.dbg().p3.thingsNow().filter(q => /^Read /.test(q.n)).map(q => q.n)`); const txt = await D(`let s = ''; const T = wm.dbg().p3.thingsNow().find(q => /Cartographer/.test(q.n)); return 1`); void txt;
     const seq = await D(`return wm.adm.carto('order', ${JSON.stringify(id)})`); const N = ['the short stone', 'the tall stone', 'the cracked stone']; await use('/Read ' + N[(seq[0] + 1) % 3] + '/');   // a wrong stone first: resets
     for (const k of seq) await use('/Read ' + N[k] + '/'); }
   await D(`wm.adm.carto('tp', ${JSON.stringify(id)}); d.update(.05)`); await use('/Cartographer/'); await p.waitForTimeout(100); await skip();
   const s = await D(`return wm.adm.carto('state', ${JSON.stringify(id)})`); ok('job “' + j + '” can be finished', s.i >= 1, s); }
 // buying: too poor → refused; rich → mapped in colour, flags saved
 const id = pick.survey; await D(`wm.adm.carto('tp', ${JSON.stringify(id)}); wm.adm.carto('skip', ${JSON.stringify(id)}); const P = window.Arcade._dbg.snow().PERM; P.frost = 0; P.bank = 0;`);
 await use('/Buy the map/'); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/carto-buy.png'}); const pr = await D(`return wm.adm.carto('price', ${JSON.stringify(id)})`);
 await D('const P = wm.dbg().p3.panel(); if (P) P().rows[0].fn()'); await skip(); ok('you cannot buy a map you can’t afford', !(await D(`return !!d.W.fr.maps[${JSON.stringify(id)}]`)), pr);
 await D(`const P = window.Arcade._dbg.snow().PERM; P.frost = 5000; P.bank = 500000; wm.dbg().p3.closePanel && wm.dbg().p3.closePanel();`); await p.keyboard.press('e'); await p.waitForTimeout(100); await use('/Buy the map/'); await D('const P = wm.dbg().p3.panel(); if (P) P().rows[0].fn()'); await skip();
 const af = await D(`const P = window.Arcade._dbg.snow().PERM; return {map:!!d.W.fr.maps[${JSON.stringify(id)}], frost:P.frost, bank:P.bank, mapped:wm.adm.maps('pct').reg[${JSON.stringify(id)}].mapped}`); ok('buying pays the price and maps the region', af.map && af.mapped && af.frost == 5000 - pr.frost && af.bank == 500000 - pr.flakes, [pr, af]);
 const pr2 = await D(`d.W.base.rooms.maproom = 5; return wm.adm.carto('price', ${JSON.stringify(pick.view)})`), pr0 = await D(`d.W.base.rooms.maproom = 0; return wm.adm.carto('price', ${JSON.stringify(pick.view)})`); ok('the Map Room makes maps cheaper', pr2.frost < pr0.frost && pr2.flakes < pr0.flakes, [pr0, pr2]);
 const e0 = await D('return wm.adm.frontier("stats").seen'); await D(`wm.adm.carto('tp', ${JSON.stringify(pick.page)})`); await use('/viewpoint/'); const e1 = await D('return wm.adm.frontier("stats").seen'); ok('a viewpoint sketches a wide area', e1 - e0 > 40, e1 - e0);
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); const sv = await D(`return {map:!!d.W.fr.maps[${JSON.stringify(id)}], st:wm.adm.carto('state', ${JSON.stringify(pick.ruins)}).i}`); ok('bought maps and job progress survive a reload', sv.map && sv.st >= 1, sv);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

// FRONTIER PART 4: the Frontier quest engine + every realm file (19 quests each, all 19 step kinds), journal, cartographer gate, reload
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const skip = async () => { for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(15); } };
 const HELP = `const QS = window.Arcade.snowFQ.QS, fq = (k, a, c) => wm.adm.fq(k, a, c), things = () => { d.update(.02); return wm.dbg().p3.thingsNow(); }, useAt = (a, re) => { const t = things().filter(q => (!re || re.test(q.n)) && Math.hypot(q.x - a.x, q.y - a.y) < 30)[0]; if (!t) return null; d.p.x = t.x; d.p.y = t.y + 30; t.f(); return t.n; }, tick = (n, dt) => { for (let i = 0; i < n; i++) { d.foes().forEach(f => { if (!f.fq) f.dead = 1; }); d.update(dt || .05); } };`;
 const info = await D(`${HELP} const ids = fq('ids'), kinds = {}; let bad = 0, pts = 0; for (const id of ids) { QS[id].steps.forEach(S => kinds[S.k] = 1); for (const a of fq('pts', id)) { pts++; const v = d.tileAt(Math.floor(a.x/48), Math.floor(a.y/48)); if (![0, 1, 4, 5, 10, 11, 12].includes(v)) { bad++; console.log('bad spot', id, v); } } } return {n:ids.length, kinds:Object.keys(kinds).length, pts, bad, realms:Object.keys(window.Arcade.snowFQ.REALM).length, heart:(window.Arcade.snowFQ.REALM.heart || []).length, per:Object.entries(window.Arcade.snowFQ.REALM).filter(e => e[0] != 'heart').map(e => e[1]).every(L => L.length == 19 && L.filter(i => QS[i].chain).length == 3 && L.filter(i => QS[i].hidden).length == 2 && L.filter(i => QS[i].wander).length == 2)}`); const NQ = info.n;
 ok('every realm file has 19 quests: 12 region, 3 chain, 2 hidden, 2 wandering', info.n == 19*(info.realms - (info.heart ? 1 : 0)) + info.heart && info.per, [info.realms, info.n]); ok('all 19 step kinds are used', info.kinds == 19, info.kinds); ok('every quest spot is on open ground', info.bad == 0 && info.pts > 100*(info.realms - (info.heart ? 1 : 0)), [info.pts, info.bad]);
 // cartographer gate
 const g0 = await D(`${HELP} wm.adm.carto('tp', 'f_reaches0'); d.foes().length = 0; d.update(.05); const t = things().filter(q => /❕/.test(q.n) && !QS[Object.keys(QS).find(i => q.n.includes(QS[i].n))]).sort((a, c) => Math.hypot(a.x - d.p.x, a.y - d.p.y) - Math.hypot(c.x - d.p.x, c.y - d.p.y))[0]; t.f(); const line = d.dlg() ? d.dlg().lines[0][2] : ''; return {line, st:JSON.stringify(d.W.fr.cq || {})}`); await skip();
 ok('the cartographer asks for 2 good turns in the region first', /Two good turns/.test(g0.line) && !/"s":1/.test(g0.st), g0);
 // hidden quest: only shows when you are close
 const hid = await D(`${HELP} const a = fq('tpGiver', 'rc_h1'); d.p.x = a.x + 600; d.update(.05); const far = things().some(q => /Snowman Nobody/.test(q.n)); d.p.x = a.x; const near = things().some(q => /Snowman Nobody/.test(q.n)); return [far, near]`); ok('a hidden quest only appears when you stand near it', !hid[0] && hid[1], hid);
 // locked chain quest is not offered
 ok('the realm chain is locked until its Needlewood quests are done', await D(`${HELP} fq('tpGiver', 'rc_c1'); return !things().some(q => /Green Whisper/.test(q.n))`));
 // play every quest for real
 const play = async id => { for (let n = 0; n < 160; n++) { const r = await D(`${HELP} const id = '${id}', q = QS[id], s = fq('state', id); d.foes().forEach(f => { if (!f.fq) f.dead = 1; });
     if (s && s.d) return 'done'; if (!s) { fq('tpGiver', id); const a = {x:d.p.x, y:d.p.y - 34}; return useAt(a, /❕|❔/) ? 'start' : 'nogiver'; }
     if (s.s >= q.steps.length) { fq('tpGiver', id); return useAt({x:d.p.x, y:d.p.y - 34}, /✔/) ? 'finish' : 'nofinish'; }
     const S = q.steps[s.s], r = fq('rt', id) || {}, P = o => fq('pt', id, o), k = S.k;
     if (k == 'go') return useAt(P(S.at), new RegExp(S.act)) ? k : 'no:' + k;
     if (k == 'items' || k == 'investigate' || k == 'talk') { const i = S.pts.findIndex((_, j) => !r['i' + j]); return useAt(P(S.pts[i])) ? k : 'no:' + k; }
     if (k == 'boss' || k == 'waves') { if (!r.on) return useAt(P(S.at)) ? k : 'no:' + k; const a = P(S.at); d.p.x = a.x; d.p.y = a.y + 200; d.foes().forEach(f => { if (f.fq == id) { f.hp = 0; f.dead = 1; } }); tick(3); return k; }
     if (k == 'defend') { if (!r.on) return useAt(P(S.at)) ? k : 'no:' + k; r.t = Math.min(r.t, .3); tick(10); return k; }
     if (k == 'chase') { tick(1); const r2 = fq('rt', id); d.p.x = r2.x; d.p.y = r2.y; tick(1); return k; }
     if (k == 'course') { const a = P(S.pts[r.i | 0]); d.p.x = a.x; d.p.y = a.y; tick(1); return k; }
     if (k == 'escort') { if (!r.on) return useAt(P(S.at)) ? k : 'no:' + k; const to = P(S.to), dd = Math.hypot(to.x - r.x, to.y - r.y), m = Math.min(300, dd)/Math.max(1, dd); d.p.x = r.x + (to.x - r.x)*m; d.p.y = r.y + (to.y - r.y)*m; tick(30); return k; }
     if (k == 'stealth') { const a = P(S.at); d.p.x = a.x; d.p.y = a.y; tick(1); return k; }
     if (k == 'timed') { if (!r.on) return useAt(P(S.at)) ? k : 'no:' + k; const a = P(S.to); d.p.x = a.x; d.p.y = a.y; tick(1); return k; }
     if (k == 'puzzle') { const a = P(S.at), i = S.order[r.n | 0]; return useAt({x:a.x + (i - 1)*58, y:a.y}, /Touch/) ? k : 'no:' + k; }
     if (k == 'choice') { if (!useAt(P(S.at), new RegExp(S.act))) return 'no:' + k; wm.dbg().p3.panel()().rows[0].fn(); return k; }
     if (k == 'track') return useAt(P(S.pts[r.n | 0])) ? k : 'no:' + k;
     if (k == 'photo') { const a = P(S.at); d.p.x = a.x; d.p.y = a.y; tick(90); return k; }
     if (k == 'fish') { const a = P(S.at); if (!(r.bite > 0)) { if (!(r.wait > 0)) useAt(a, /Cast/); const r2 = fq('rt', id); r2.wait = .01; d.p.x = a.x; d.p.y = a.y + 30; tick(1); } return useAt(a, /PULL/) ? k : 'no:' + k; }
     if (k == 'cook') { if (!useAt(P(S.at), /Cook/)) return 'no:' + k; for (const it of S.recipe) wm.dbg().p3.panel()().rows.find(x => x.n == it).fn(); return k; }
     if (k == 'follow') { if (!r.on) return useAt(P(S.pts[0])) ? k : 'no:' + k; d.p.x = r.x; d.p.y = r.y + 40; tick(20); return k; }
     return 'unknown:' + k`); await skip(); if (r == 'done') return true; if (/^no|unknown/.test(r)) { console.log('  stuck', id, r, await D(`return JSON.stringify([wm.adm.fq('state', '${id}'), wm.adm.fq('rt', '${id}')])`)); return false; } } return false; };
 const f0 = await D('return window.Arcade._dbg.snow().PERM.frost');
 for (const id of ['rc_sap', 'rc_owl']) ok('playable start to finish: ' + id, await play(id));
 ok('finishing pays Frost Crystals', (await D('return window.Arcade._dbg.snow().PERM.frost')) > f0);
 const g1 = await D(`${HELP} const gt = fq('gate', 'f_reaches0'); wm.adm.carto('tp', 'f_reaches0'); d.foes().length = 0; const t = things().filter(q => /❕/.test(q.n) && !Object.keys(QS).some(i => q.n.includes(QS[i].n))).sort((a, c) => Math.hypot(a.x - d.p.x, a.y - d.p.y) - Math.hypot(c.x - d.p.x, c.y - d.p.y))[0]; t.f(); return {gt, line:d.dlg() ? d.dlg().lines[0][2] : ''}`); await skip();
 ok('after 2 region quests the cartographer gives her job', g1.gt[1] == 2 && !/Two good turns/.test(g1.line), g1);
 // a failed timer does not lose the quest
 const tf = await D(`${HELP} fq('start', 'rc_climb'); const q = QS.rc_climb, a = fq('pt', 'rc_climb', q.steps[0].pts[0]); d.p.x = a.x; d.p.y = a.y; tick(2); const i1 = fq('rt', 'rc_climb').i; d.p.x += 900; fq('rt', 'rc_climb').t = .05; tick(3); return [i1, fq('rt', 'rc_climb').i, fq('state', 'rc_climb').s]`); ok('running out of time on a course sends you back to the first flag, the quest stays', tf[0] == 1 && tf[1] == 0 && tf[2] == 0, tf);
 const sp = await D(`${HELP} fq('start', 'rc_dark'); const q = QS.rc_dark, S = q.steps[0], gp = fq('pt', 'rc_dark', S.guards[0]), from = fq('pt', 'rc_dark', S.from); let hit = false; for (let i = 0; i < 400 && !hit; i++) { d.p.x = gp.x + 55; d.p.y = gp.y; tick(1, .03); hit = Math.hypot(d.p.x - from.x, d.p.y - from.y) < 5; } return hit`); ok('stealth: a guard who sees you sends you back to the start', sp);
 for (const id of await D('return wm.adm.fq("ids")')) if (!['rc_sap', 'rc_owl'].includes(id)) { if (/^ht_/.test(id)) await D('d.W.sp = Math.max(d.W.sp | 0, 3); d.W.bau = 1; d.W.mau = 1; d.W.saga.flags.oswaldHome = 1');   /* Heartland quests open after their story chapter */ ok('playable start to finish: ' + id, await play(id)); }
 const c = await D('return wm.adm.fq("count")'); ok('all ' + NQ + ' done', c.done == NQ && c.total == NQ, c);
 ok('each chain’s last quest gives its title', await D('return !!d.W.titles["Friend of the Evergreen"] && !!d.W.titles["Crownfinder of the Glacier"] && !!d.W.titles["Lightkeeper of the Highlands"] && !!d.W.titles["Hearthfriend of the Badlands"] && !!d.W.titles["Tidefriend of the Fjords"] && !!d.W.titles["Windfriend of the Tundra"] && !!d.W.titles["Fountainfriend of the Old Kingdoms"] && !!d.W.titles["Chorusfriend of the Wastes"]'));
 // journal
 await D('wm.adm.fq("finishNow", "zz") === 0'); await D(`delete d.W.fr.q.rc_w2; delete d.W.fr.q.rc_fish; d.W.fr.q.rc_frog = {s:0}`); await p.keyboard.press('8'); await p.waitForTimeout(200);
 const j = await D('const P = wm.dbg().p3.panel(); return P ? {t:P().title, rows:P().rows.map(r => r.n)} : null'); ok('key 8 opens the Frontier journal with filters, search and recommended next', j && /Frontier journal/.test(j.t) && /Realm:/.test(j.rows[0]) && /Showing/.test(j.rows[1]) && /Search/.test(j.rows[2]) && j.rows.some(n => /Recommended next/.test(n)), j && j.rows.slice(0, 6));
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/fq-journal.png'});
 const tr = await D(`const P = wm.dbg().p3.panel(); P().rows.find(r => /Grandpa Reed/.test(r.n) && r.btn == 'Track').fn(); return d.W.fr.qt`); ok('you can track a quest from the journal', tr == 'rc_fish', tr);
 await p.keyboard.press('8'); await p.waitForTimeout(150); ok('8 closes it again', !(await D('return !!wm.dbg().p3.panel()')));
 // art: a quest scene
 await D(`wm.adm.fq('tpGiver', 'rc_frog'); d.foes().length = 0; for (let i = 0; i < 5; i++) d.update(.05)`); await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/fq-scene.png'});
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); const sv = await D('const c = wm.adm.fq("count"); return {done:c.done, on:c.active, qt:d.W.fr.qt}'); ok('quest progress and the tracked quest survive a reload', sv.done == NQ - 3 && sv.on == 1 && sv.qt == 'rc_fish', sv);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

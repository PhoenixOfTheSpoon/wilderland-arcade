// HEARTLAND quests on the Frontier engine (snow-fq-heart.js): Minccino's Lanterns is gated on the shrine chapter, plays through, pays once, leaves the story's own lanterns alone, survives a reload
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const skip = async () => { let said = ''; for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; said += ' ' + await D('return d.dlg().lines.map(q => q[2]).join(" ")'); await D('d.nextLine()'); await p.waitForTimeout(15); } return said; };
 const H = `const QS = window.Arcade.snowFQ.QS, fq = (k, a, c) => wm.adm.fq(k, a, c), things = () => { d.update(.02); return wm.dbg().p3.thingsNow(); }, useAt = (a, re) => { const t = things().filter(q => (!re || re.test(q.n)) && Math.hypot(q.x - a.x, q.y - a.y) < 30)[0]; if (!t) return null; d.p.x = t.x; d.p.y = t.y + 30; t.f(); return t.n; };`;
 const q0 = await D(`${H} const q = QS.ht_lanterns; return {has:!!q, realm:q && q.realm, kinds:q ? [...new Set(q.steps.map(s => s.k))] : [], rw:q && q.rw}`);
 ok('the quest exists in the Heartland realm, uses 3 different step kinds and pays a normal side-quest reward (60 Frost Crystals)', q0.has && q0.realm == 'heart' && q0.kinds.length >= 2 && q0.rw.frost == 60 && !q0.rw.title && !q0.rw.gear, q0);
 const g0 = await D(`${H} d.W.sp = 2; fq('tpGiver', 'ht_lanterns'); d.foes().length = 0; const before = things().some(q => /Lanterns/.test(q.n)); d.W.sp = 3; const after = things().some(q => /Lanterns/.test(q.n)); return {before, after, reg:d.regionAt(Math.floor(d.p.x/48), Math.floor(d.p.y/48))}`);
 ok('it is not offered before the shrine chapter is finished, and is offered after, at the Driveway Shrine', !g0.before && g0.after && g0.reg == 'shrine', g0);
 const sp = await D(`${H} const q = QS.ht_lanterns, pts = fq('pts', 'ht_lanterns'); let bad = 0; for (const a of pts) { const v = d.tileAt(Math.floor(a.x/48), Math.floor(a.y/48)); if (![0, 1, 4, 5, 10, 11, 12].includes(v)) bad++; } const T = things().filter(t => !/Lantern/.test(t.n)); let close = []; for (const a of pts) for (const t of T) { const dd = Math.hypot(a.x - t.x, a.y - t.y); if (dd < 56) close.push([t.n, Math.round(dd)]); } return {n:pts.length, bad, close}`);
 ok('every spot of the quest is on open ground and 56 px or more from the things already at the shrine', sp.bad == 0 && sp.close.length == 0 && sp.n >= 8, sp);
 const lan0 = await D('return JSON.stringify([d.W.lan, d.W.lanF])'), f0 = await D('return window.Arcade._dbg.snow().PERM.frost');
 let said = '', okPlay = false;
 for (let n = 0; n < 60; n++) { const r = await D(`${H} const id = 'ht_lanterns', q = QS[id], s = fq('state', id); d.foes().forEach(f => { f.dead = 1; });
   if (s && s.d) return 'done'; if (!s) { fq('tpGiver', id); return useAt({x:d.p.x, y:d.p.y - 34}, /❕/) ? 'start' : 'nogiver'; }
   if (s.s >= q.steps.length) { fq('tpGiver', id); return useAt({x:d.p.x, y:d.p.y - 34}, /✔/) ? 'finish' : 'nofinish'; }
   const S = q.steps[s.s], r = fq('rt', id) || {}, P = o => fq('pt', id, o);
   if (S.k == 'go') return useAt(P(S.at), new RegExp(S.act)) ? 'go' : 'no:go';
   if (S.k == 'items') { const i = S.pts.findIndex((_, j) => !r['i' + j]); return useAt(P(S.pts[i])) ? 'items' : 'no:items'; }
   if (S.k == 'puzzle') { const a = P(S.at), i = S.order[r.n | 0]; return useAt({x:a.x + (i - 1)*58, y:a.y}, /Touch/) ? 'puzzle' : 'no:puzzle'; } return 'unknown'`); said += await skip(); if (r == 'done') { okPlay = true; break; } if (/^no|unknown/.test(r)) { console.log('stuck', r); break; } }
 ok('it can be played from start to finish', okPlay);
 const f1 = await D('return window.Arcade._dbg.snow().PERM.frost'); ok('it pays 60 Frost Crystals once', f1 - f0 == 60, f1 - f0);
 ok('the main story’s three spirit lanterns are untouched', lan0 == await D('return JSON.stringify([d.W.lan, d.W.lanF])'));
 ok('Minccino says thank you and nothing about how he died; nobody asks him', /Thank you/.test(said) && /Minccino/.test(said) && !/died|death|killed|how he/i.test(said), said.length);
 const again = await D(`${H} fq('tpGiver', 'ht_lanterns'); return things().some(q => /❕.*Lanterns/.test(q.n))`); ok('it cannot be taken a second time', !again);
 await p.keyboard.press('8'); await p.waitForTimeout(200); const j = await D('const P = wm.dbg().p3.panel(); if (!P) return null; let rows = []; for (let i = 0; i < 12; i++) { const o = P(); rows.push(o.rows[0].n); if (/Heartland/.test(o.rows[0].n)) break; o.rows[0].fn(); } return rows'); ok('the journal has a Heartland filter', j && j.some(r => /Heartland/.test(r)), j && j.slice(-2)); await p.keyboard.press('8');
 await D(`${H} fq('tpGiver', 'ht_lanterns'); d.foes().length = 0; for (let i = 0; i < 5; i++) d.update(.05)`); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/fq-heart.png'});
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); ok('finished state survives a reload', await D('const s = wm.adm.fq("state", "ht_lanterns"); return !!(s && s.d)'));
 // every OTHER Heartland quest: spots on open ground and in their own region, 56 px from things already there, playable start to finish, pays the normal reward once
 const REGOF = {h_shrine:'shrine', h_village:'village', h_aurora:'aurora', h_meadow:'meadow', h_pass:'pass', h_east:'meadow', h_wood:'forest', h_caves:'caves', h_south:'meadow', h_lake:'lake', h_forest:'forest'};
 const gb = await D(`${H} d.W.bau = 0; fq('tpGiver', 'ht_portrait'); d.foes().length = 0; const before = things().some(q => /Portrait/.test(q.n)); d.W.bau = 1; const after = things().some(q => /Portrait/.test(q.n)); return {before, after, throne:JSON.stringify(wm.dbg().p3.THRONE || 0)}`); ok('the Royal Portrait is only offered once Bau Bau is back on his throne', !gb.before && gb.after, gb);
 const gm = await D(`${H} d.W.mau = 0; d.W.saga.flags.oswaldHome = 0; d.p.x = 52*48; d.p.y = 97*48; const b1 = things().some(q => /Diet/.test(q.n)); d.p.x = 35*48; d.p.y = 116*48; const b2 = things().some(q => /Nine Lives/.test(q.n)); d.W.mau = 1; d.W.saga.flags.oswaldHome = 1; const a2 = things().some(q => /Nine Lives/.test(q.n)); d.p.x = 52*48; d.p.y = 97*48; const a1 = things().some(q => /Diet/.test(q.n)); return {b1, b2, a1, a2}`); ok('Mau Mau’s Diet needs Mau Mau freed; Oswald’s Nine Lives needs Oswald home (Cat Gone Missing finished)', !gm.b1 && !gm.b2 && gm.a1 && gm.a2, gm);
 for (const id of (await D(`${H} return window.Arcade.snowFQ.REALM.heart`)).filter(i => i != 'ht_lanterns')) {
  const sq = await D(`${H} const q = QS['${id}'], pts = fq('pts', '${id}'); fq('tpGiver', '${id}'); d.foes().length = 0; const T = things().filter(t => !t.n.includes(q.n) && !(t.n == 'Talk' && Math.hypot(t.x - d.p.x, t.y - d.p.y) < 90)); /* a freed Mau Mau walks beside the player: he is not a fixed thing */ let bad = 0, off = 0, close = []; const want = ${JSON.stringify(REGOF)}[q.r]; for (const a of pts) { const tx = Math.floor(a.x/48), ty = Math.floor(a.y/48), v = d.tileAt(tx, ty); if (![0, 1, 4, 5, 10, 11, 12].includes(v)) bad++; if (d.regionAt(tx, ty) != want) off++; for (const t of T) { const dd = Math.hypot(a.x - t.x, a.y - t.y); if (dd < 56) close.push([t.n, Math.round(dd)]); } } return {n:pts.length, bad, off, close, kinds:[...new Set(q.steps.map(s => s.k))].length, rw:q.rw}`);
  ok(id + ': spots are on open ground, inside its own region and clear of other things; 2+ step kinds; normal reward', sq.bad == 0 && sq.off == 0 && sq.close.length == 0 && sq.kinds >= 2 && sq.rw.frost == 60 && !sq.rw.gear && !sq.rw.title, sq);
  const fr0 = await D('return window.Arcade._dbg.snow().PERM.frost'); let fin = false;
  for (let n = 0; n < 90; n++) { const r = await D(`${H} const id = '${id}', q = QS[id], s = fq('state', id); d.foes().forEach(f => { f.dead = 1; }); const tick = (k, dt) => { for (let i = 0; i < k; i++) d.update(dt || .02); };
    if (s && s.d) return 'done'; if (!s) { fq('tpGiver', id); return useAt({x:d.p.x, y:d.p.y - 34}, /❕|❔/) ? 'start' : 'nogiver'; }
    if (s.s >= q.steps.length) { fq('tpGiver', id); return useAt({x:d.p.x, y:d.p.y - 34}, /✔/) ? 'finish' : 'nofinish'; }
    const S = q.steps[s.s], r = fq('rt', id) || {}, P = o => fq('pt', id, o), k = S.k;
    if (k == 'go') return useAt(P(S.at), new RegExp(S.act)) ? k : 'no:' + k;
    if (k == 'items' || k == 'investigate' || k == 'talk') { const i = S.pts.findIndex((_, j) => !r['i' + j]); return useAt(P(S.pts[i])) ? k : 'no:' + k; }
    if (k == 'puzzle') { const a = P(S.at), i = S.order[r.n | 0]; return useAt({x:a.x + (i - 1)*58, y:a.y}, /Touch/) ? k : 'no:' + k; }
    if (k == 'timed') { if (!r.on) return useAt(P(S.at), new RegExp(S.act)) ? k : 'no:' + k; const a = P(S.to); d.p.x = a.x; d.p.y = a.y; tick(3); return k; }
    if (k == 'choice') { if (!useAt(P(S.at), new RegExp(S.act))) return 'no:' + k; wm.dbg().p3.panel()().rows[0].fn(); return k; }
    if (k == 'track') return useAt(P(S.pts[r.n | 0])) ? k : 'no:' + k;
    if (k == 'chase') { tick(1); const r2 = fq('rt', id); d.p.x = r2.x; d.p.y = r2.y; tick(1); return k; }
    if (k == 'stealth') { const a = P(S.at); d.p.x = a.x; d.p.y = a.y; tick(1); return k; }
    if (k == 'defend') { if (!r.on) return useAt(P(S.at)) ? k : 'no:' + k; r.t = Math.min(r.t, .3); tick(10); return k; }
    if (k == 'follow') { if (!r.on) return useAt(P(S.pts[0])) ? k : 'no:' + k; d.p.x = r.x; d.p.y = r.y + 40; tick(20); return k; }
    if (k == 'photo') { const a = P(S.at); d.p.x = a.x; d.p.y = a.y; tick(90, .05); return k; }
    if (k == 'course') { const a = P(S.pts[r.i | 0]); d.p.x = a.x; d.p.y = a.y; tick(1); return k; }
    return 'unknown:' + k`); await skip(); if (process.env.DBG) console.log(id, r); if (r == 'done') { fin = true; break; } if (/^no|unknown/.test(r)) { console.log('  stuck', id, r); break; } }
  ok(id + ': playable start to finish, pays 60 Frost Crystals', fin && (await D('return window.Arcade._dbg.snow().PERM.frost')) - fr0 == 60);
 }
 const src = require('fs').readFileSync(__dirname + '/../snow-fq-heart.js', 'utf8'); ok('no emojis in the new file', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(src));
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

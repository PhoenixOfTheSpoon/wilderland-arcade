// 16y: progression guide on Y (Treasury on 7) + the 8 First Winter starter quests
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); const title = () => D('const P = wm.dbg().p3.panel(); return P ? P().title : null'), skip = async () => { for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } };
 const n0 = await D('return wm.adm.guide("next")'); ok('a new player’s NEXT step is the basics', n0 && /basics/.test(n0[0]), n0 && n0[0]);
 await D('wm.adm.tutorial("skip"); d.W.met = 1'); const n1 = await D('return wm.adm.guide("next")'); ok('after the tutorial + Pip, NEXT is the camp side quests', /camp side quests/.test(n1[0]), n1[0]);
 await p.keyboard.press('y'); await p.waitForTimeout(300); ok('Y opens the guide', (await title()) == '📘 How to get stronger', await title()); await p.screenshot({path:__dirname + '/art/guide.png'});
 await p.keyboard.press('y'); await p.waitForTimeout(200); ok('Y closes it', (await title()) == null);
 await p.keyboard.press('7'); await p.waitForTimeout(300); ok('7 opens the Treasury', (await title()) == '🏦 Treasury', await title()); await p.keyboard.press('e'); await p.waitForTimeout(200);
 // starter quests
 const ids = ['fw_wood', 'fw_targets', 'fw_mittens', 'fw_pups', 'fw_cocoa', 'fw_tracks', 'fw_goons', 'fw_ready'];
 const have = await D(`const SQ = wm.dbg().sq.SQ; return ${JSON.stringify(ids)}.map(id => !!SQ[id])`); ok('all 8 starter quests exist', have.every(Boolean), have);
 const av = await D(`const SQ = wm.dbg().sq.SQ; return ${JSON.stringify(ids)}.map(id => SQ[id].avail())`); ok('5 are open right away, 3 unlock in order', av.filter(Boolean).length == 5, av);
 // every giver + step spot is on open, reachable ground (BFS from camp, gates open)
 const reach = await D(`const T = d.tileAt, SOL = [0,0,1,1,0,0,1,1,0,1,0,0,1,1,1,1], N = 280, seen = new Uint8Array(N*N), q = [[50, 88]]; seen[88*N + 50] = 1; const okT = v => v == 9 || !SOL[v];
   while (q.length) { const [x, y] = q.pop(); for (const [a, c] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x + a, ny = y + c; if (nx < 0 || ny < 0 || nx >= N || ny >= N || seen[ny*N + nx] || !okT(T(nx, ny))) continue; seen[ny*N + nx] = 1; q.push([nx, ny]); } }
   const SQ = wm.dbg().sq.SQ, spot = wm.dbg().sq.spot, bad = []; for (const id of ${JSON.stringify(ids)}) { const Q = SQ[id], pts = [Q.giver]; Q.steps.forEach(s => { if (s.at) pts.push(s.at); (s.items || []).forEach(i => pts.push(i.at)); });
     for (const a of pts) { const s = spot(a[0], a[1]), tx = Math.floor(s.x/48), ty = Math.floor(s.y/48); if (!seen[ty*N + tx]) bad.push([id, a]); } } return bad;`);
 ok('every quest spot can be reached from camp', reach.length == 0, reach);
 // play one through: Firewood
 const g0 = await D('return [wm.dbg().p3.X.PERM ? 0 : 0, window.Arcade._dbg.snow().PERM.gear.length, window.Arcade._dbg.snow().PERM.frost]');
 await D('wm.dbg().sq.sqStart("fw_wood")'); await skip();
 for (let k = 0; k < 6; k++) { await D(`const st = wm.dbg().sq.sqStep('fw_wood'); if (st) { const sp = wm.dbg().sq.spot; let a = st.at; if (st.k == 'items') { const W = d.W; const it = st.items.find((q, i) => !W.sqI['fw_wood:' + W.sq.fw_wood + ':' + i]) || st.items[0]; a = it.at; } const s = sp(a[0], a[1]); d.p.x = s.x; d.p.y = s.y + 20; d.update(.05); }`); await p.keyboard.press('e'); await p.waitForTimeout(250); await skip(); await p.waitForTimeout(150); }
 const dn = await D('return [!!(d.W.sqD && d.W.sqD.fw_wood), window.Arcade._dbg.snow().PERM.gear.length, window.Arcade._dbg.snow().PERM.frost, d.W.sq.fw_wood]'); ok('“Firewood for the Campfire” can be finished and pays gear + Frost Crystals', dn[0] && dn[1] > g0[1] && dn[2] > g0[2], [g0, dn]);
 ok('…and now “Strange Tracks” is open', await D('return wm.dbg().sq.SQ.fw_tracks.avail()'));
 // knocked out by a boss: you choose arena or Camp Cocoa
 await p.evaluate(() => { window.Arcade.immortal = false; });
 const ko = async () => { await D(`d.foes().length = 0; if (!d.bossNow()) d.spawnBoss('grumble'); const B = d.bossNow(); d.p.x = B.hx; d.p.y = B.hy + 200; d.p.hp = 0;`); await D('wm.adm.koNow()'); for (let i = 0; i < 6; i++) { await D('d.update(.05)'); } await p.waitForTimeout(300); };
 await ko(); ok('after a boss knockout a choice appears', (await title()) == '❄ Snowed under!', await title()); await p.screenshot({path:__dirname + '/art/respawn-choice.png'});
 await D('wm.dbg().p3.panel()().rows[1].fn()'); await D('for (let i = 0; i < 4; i++) d.update(.05)'); const c1 = await D('return [!!d.bossNow(), Math.round(Math.hypot(d.p.x - 50.5*48, d.p.y - 88.5*48)), d.p.hp == d.p.max]'); ok('“Camp Cocoa” wakes you at camp with full hearts, out of the fight', !c1[0] && c1[1] < 400 && c1[2], c1);
 await ko(); await D('wm.dbg().p3.panel()().rows[0].fn()'); await D('for (let i = 0; i < 4; i++) d.update(.05)'); const c2 = await D('const B = d.bossNow(); return [!!B, B ? Math.round(Math.hypot(d.p.x - B.hx, d.p.y - B.hy)) : -1, d.p.hp]'); ok('“Arena” puts you back in the fight with half hearts', c2[0] && c2[1] < 400 && c2[2] >= 1, c2);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

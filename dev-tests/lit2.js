// Burning Winter part 6: Lit chapters 6–10, the finale, the reveal, the world heals
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; });
 const skip = async () => { for (let i=0;i<40;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } };
 const st = () => D('const s = SG.litAdm("state"); return {on:s.L.on, ch:s.L.ch, st:s.L.st, k:s.step && s.step.k, heat:s.L.heat, end:s.L.end | 0}');
 const tick = (n, dt = .05) => D(`for (let i = 0; i < ${n}; i++) d.update(${dt});`);
 const tp = k => D(`const P = SG.litAdm("state").SP["${k}"]; d.p.x = P.x; d.p.y = P.y + 10; d.foes().length = 0;`);
 const talk = re => D(`const T = d.things().find(t => ${re}.test(t.n)); if (T) T.f(); return !!T`);
 const killBoss = async () => { await D('const B = d.bossNow(); if (B) { B.hp = 1; d.hurtBoss(50, {mine:1, x:B.x, y:B.y}); }'); await tick(10); await skip(); };
 await skip(); await D('d.W.saga.flags.godDown = 1; d.W.saga.flags.oswaldHome = 1;'); await D('SG.litAdm("ch", 6)'); await tick(3); await skip();
 let s = await st(); ok('Chapter 6 starts (World Heat 5)', s.on && s.ch == 6 && s.st == 0 && s.heat == 5, s);
 await tp('camp'); ok('Ch6 opening talk at camp', await talk('/keeps are glowing red/')); await skip(); s = await st(); ok('→ retake Scorched Keeps step', s.k == 'keeps', s);
 const g6 = await D('return SG.goal().n'); ok('goal arrow points at a Scorched Keep (0/2)', /0\/2/.test(g6), g6);
 await D("for (const id of ['thorn', 'cliff']) { d.W.kp.k[id].s = 2; }"); await tick(3); s = await st(); ok('2 keeps retaken → next step', s.k == 'talk', s);
 await tp('camp'); await talk('/Cultist/'); await skip(); s = await st(); ok('Ch6 done → Ch7, Heat 6', s.ch == 7 && s.heat == 6, s);
 // Ch7 allies
 await tp('camp'); await talk('/war council/'); await skip(); s = await st(); ok('allies step', s.k == 'clues', s);
 for (const k of ['loki', 'tower', 'square']) { await tp(k); await D(`const T = d.things().find(t => /Ask for help/.test(t.n) && Math.hypot(t.x - d.p.x, t.y - d.p.y) < 200); if (T) T.f();`); await skip(); }
 s = await st(); ok('Loki, Northwatch and Emberford join', s.k == 'kill', s);
 await tp('square'); await tick(2); await D('d.foes().filter(f => f.litq).forEach(f => d.p3.hurtFoeT(f, 1e6, {}));'); await tick(10); s = await st(); ok('Emberford held', s.k == 'talk', s);
 await tp('camp'); await talk('/waiting at Camp Cocoa/'); await skip(); s = await st(); ok('Oswald arrives → Ch8', s.ch == 8 && s.k == 'go', s);
 // Ch8
 await tp('light'); await tick(2); await skip(); s = await st(); ok('the lighthouse', s.k == 'clues', s);
 for (const k of ['cottage', 'wreck']) { await tp(k); await D(`const T = d.things().find(t => /clues/.test(t.n) && Math.hypot(t.x - d.p.x, t.y - d.p.y) < 200); if (T) T.f();`); await skip(); }
 s = await st(); ok('cottage + wreck searched (Snowgoose letter)', s.k == 'go', s);
 await tp('light'); await tick(2); await skip(); await tick(4); let bo = await D('const B = d.bossNow(); return B ? {k:B.k, max:Math.round(B.max)} : null'); ok('Lit fight 4 at the lighthouse (a longer fight than a region boss)', bo && bo.k == 'lit4' && bo.max >= 1.5*(await D('return wm.adm.bossHp("grumble")')), bo);
 await D('const B = d.bossNow(); B.hp = B.max*.3;'); await tick(3); await skip(); s = await st(); ok('Lit escapes again → Ch9', s.ch == 9 && !(await D('return !!d.bossNow()')), s);
 // Ch9
 await tp('camp'); await talk('/sun over the clouds/'); await skip();
 for (const k of ['tower', 'shaft']) { await tp(k); await tick(3); await D('const q = SG.litAdm("state").fs; q && q.list.forEach(f => { f.out = 1; });'); await tick(3); }
 s = await st(); ok('beacon fires out on Northwatch and the quarry', s.k == 'keeps', s);
 await D("for (const id of ['black', 'cinder']) d.W.kp.k[id].s = 2;"); await tick(3); s = await st(); ok('4 keeps retaken', s.k == 'talk', s);
 await tp('camp'); await talk('/road of stars/'); await skip(); s = await st(); ok('→ Chapter 10: The Last Light', s.ch == 10 && s.k == 'go', s);
 await D("d.p.x = 140*48; d.p.y = 140*48;"); await tick(2); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/lit2-sky.png'});
 // Ch10 finale
 await tp('peak'); await tick(2); await skip(); await tick(4); bo = await D('const B = d.bossNow(); return B ? {k:B.k, max:Math.round(B.max), ph:B.phases} : null'); ok('the finale: Lit, the Last Light (5 phases, ~8× a region boss)', bo && bo.k == 'lit5' && bo.max >= 6*(await D('return wm.adm.bossHp("grumble")')) && bo.ph == 5, bo);
 const esc = await D('const B = d.bossNow(); B.hp = B.max*.3; for (let i = 0; i < 40; i++) d.update(.05); return !!d.bossNow()'); ok('no escape this time', esc);
 const atk = await D('let beams = 0, sun = 0; for (let i = 0; i < 400; i++) { d.update(.05); const h = SG.litAdm("state").hz; beams = Math.max(beams, h.filter(q => !q.c && q.len == 1300).length); sun = Math.max(sun, h.filter(q => q.c && q.r == 95).length); } return [beams, sun]'); ok('lighthouse beams + falling sun pieces', atk[0] >= 1 && atk[1] >= 1, atk);
 await p.screenshot({path:__dirname + '/lit2-finale.png'});
 const f0 = await D('return window.Arcade._dbg.snow().PERM.frost');
 await D('d.nextLine && 0;'); await killBoss(); await tick(5); await skip();
 s = await st(); const end = await D('return [d.W.titles["Keeper of the Light"], window.Arcade._dbg.snow().PERM.frost, SG.litAdm("state").L.rd]');
 ok('the reveal plays, the world heals, title Keeper of the Light', s.end == 1 && end[0] == 1 && end[1] > f0, [s, end]);
 const fires = await D('d.p3.FX && d.p3.FX() ? 0 : 0; return wm.adm.fireCount ? wm.adm.fireCount() : -1');
 const hb = await D('for (let i = 0; i < 1300; i++) d.update(.05); return SG.litAdm("state").L.hb'); ok('burned land regrows over time (only while you play)', hb >= 3, hb);
 await tp('light'); await D('d.p.y += 200;'); await tick(2); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/lit2-home.png'});
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

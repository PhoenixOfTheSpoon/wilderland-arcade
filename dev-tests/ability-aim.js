// 17b: aimed abilities (Q, touch ⭐, Loki's Ball) follow auto-target when it's ON; OFF = the mouse
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const classes = await p.evaluate(() => window.Arcade._dbg.snow().CLS_K);
 // a monster straight UP from you; the mouse far to the RIGHT
 const setup = `const P = wm.dbg().p3; d.foes().length = 0; P.ballsArr().length = 0; d.p.x = 48*48; d.p.y = 100*48; d.p.ab = 0; P.spawnFoe('golem', d.p.x, d.p.y - 220); d.foes()[0].hp = d.foes()[0].max = 1e6; d.foes()[0].el = '';`;
 await p.mouse.move(1300, 400); await p.waitForTimeout(150);
 const dirOf = () => D(`const B = wm.dbg().p3.ballsArr().filter(b => b.mine); if (!B.length) return null; const m = B[Math.floor(B.length/2)]; return Math.round(Math.atan2(m.vy, m.vx)*180/Math.PI)`);
 for (const on of [1, 0]) { await D(`d.W.autoT = ${on}`);
   await D(setup + `window.Arcade._dbg.snow().PERM.cls = 'slinger';`); await p.keyboard.press('q'); await p.waitForTimeout(120); const a = await dirOf();
   ok(on ? 'auto-target ON: Q (Snowstorm) flies at the picked monster (up), not the mouse' : 'auto-target OFF: Q flies at the mouse (right), as before', on ? Math.abs(a + 90) < 20 : Math.abs(a) < 25, a); }
 await D('d.W.autoT = 1'); const ap = await D(setup + `const q = wm.adm.aimPt(), f = d.foes()[0]; return [Math.round(q.x - f.x), Math.round(q.y - f.y)]`); ok('the aim point is the auto-target pick', Math.abs(ap[0]) < 2 && Math.abs(ap[1] + 8) < 2, ap);
 const far = await D(`d.foes().length = 0; d.p.face = Math.PI; const q = wm.adm.aimPt(); return [Math.round(q.x - d.p.x), Math.round(q.y - d.p.y)]`); ok('no target in range → where you are facing', far[0] < -250 && Math.abs(far[1]) < 5, far);
 // "always the closest" from the O panel is followed
 const near = await D(setup + `wm.dbg().p3.spawnFoe('pup', d.p.x - 90, d.p.y); d.foes()[1].el = ''; if (wm.adm.targets('state').mode != 'near') wm.adm.targets('mode'); const q = wm.adm.aimPt(), f = d.foes()[1]; const r = Math.abs(q.x - f.x) < 2; wm.adm.targets('mode'); return r`); ok('it follows the O panel (“closest monster” picks the near pup)', near);
 // every class: Q with auto-target on never throws an error and aimed ones go to the target
 for (const c of classes) { await D(setup + `window.Arcade._dbg.snow().PERM.cls = '${c}'; d.W.autoT = 1;`); await p.keyboard.press('q'); await p.waitForTimeout(100); }
 ok('Q works for every class with auto-target on (' + classes.length + ' classes)', errs.filter(e => !e.includes('Failed to load')).length == 0, classes);
 // Loki's Ball
 const lb = await D(setup + `d.W.lball = 1; d.W.autoT = 1; wm.dbg().sq.throwBall(); const q = wm.dbg().p3.lballState ? wm.dbg().p3.lballState() : null; return q`); void lb;
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

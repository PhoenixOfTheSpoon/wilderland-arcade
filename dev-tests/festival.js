// P3a/P3b: The Frostlight Festival: dates, admin, decorations draw, the Camp Cocoa story (light 4 lanterns, gift exchange, reward once).
const L = require('./lib.js');
;(async () => { const {b, p, D, errs, world} = await L.start({ctx:{viewport:{width:1000, height:640}}}); await world(); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
  const F = 'const F = window.Arcade.snowFestival; ';
  ok('dates: Dec 2 off, Dec 3 on, Jan 2 on, Jan 3 off', await D(F + 'return [F.inDates(new Date(2026, 11, 2)), F.inDates(new Date(2026, 11, 3)), F.inDates(new Date(2027, 0, 2)), F.inDates(new Date(2027, 0, 3))].join()') == 'false,true,true,false');
  await D('wm.adm.festival("start"); d.W.festQ = null; d.p.x = 50*48 + 200; d.p.y = 87.3*48'); await p.waitForTimeout(400);
  const lab = () => D('return d.p3.thingsNow().map(q => q.n).filter(n => /Festival|lantern/.test(n))');
  ok('the festival spot is there', (await lab()).some(n => /Festival/.test(n)), await lab());
  const skip = async () => { for (let i = 0; i < 20; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } };
  const fest = async () => { await D('d.p3.thingsNow().find(q => /^Festival/.test(q.n)).f()'); await skip(); };
  await fest(); ok('Old Pip asks for 4 lanterns', (await lab()).filter(n => /lantern/.test(n)).length == 4, await lab());
  for (let i = 0; i < 4; i++) await D('d.p3.thingsNow().find(q => q.n == "Light the lantern").f()');
  ok('all 4 lit', await D('return Object.keys(d.W.festQ.lit).length') == 4);
  const f0 = await D('return window.Arcade._dbg.snow().PERM.frost'); await fest();
  ok('gift exchange pays once + title', await D('return d.W.festQ.s') == 2 && (await D('return window.Arcade._dbg.snow().PERM.frost')) > f0 && await D('return !!(d.W.titles && d.W.titles["Lantern Lighter"])'));
  const f1 = await D('return window.Arcade._dbg.snow().PERM.frost'); await fest(); ok('no second reward', (await D('return window.Arcade._dbg.snow().PERM.frost')) == f1);
  await D('wm.adm.festival("stop")'); ok('festival off: no festival spot', !(await lab()).length);
  ok('no page errors', errs.filter(e => !/Failed to load/.test(e)).length == 0, errs.slice(0, 3)); await b.close(); })();

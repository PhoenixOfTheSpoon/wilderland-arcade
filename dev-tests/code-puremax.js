// 17c: the admin-only PURE gear code. The code itself is NEVER written in the repo: pass it in when you run the test →  WL_CODE=<the code> node dev-tests/code-puremax.js
const L = require('./lib.js'); const CODE = process.env.WL_CODE;
(async()=>{ if (!CODE) { console.log('SKIP: set WL_CODE to the admin code to run this test (it is not stored anywhere in the repo)'); return; }
 const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1500);
 const red = code => p.evaluate(code => new Promise(res => window.Arcade._dbg.snow().redeem(code, res)), code);
 const gear = () => p.evaluate(() => { const S = window.Arcade._dbg.snow(), P = S.PERM; return {n:P.gear.length, pure:P.gear.filter(x => x.rar >= 21).map(x => x.slot).sort(), eq:Object.keys(P.eq).filter(sl => { const it = P.gear.find(x => x.id == P.eq[sl]); return it && it.rar >= 21 && it.lv == 10; }).sort(), names:P.gear.map(x => x.name), frost:P.frost}; });
 // some gear I already own (one slot already PURE)
 await p.evaluate(() => { const S = window.Arcade._dbg.snow(); S.makeGear(3, 'gloves'); S.makeGear(5, 'boots'); const it = S.makeGear(21, 'hat'); it.rar = 21; it.lv = 10; S.PERM.eq.hat = it.id; window.__hat = it.id; });
 const g0 = await gear();
 // not the admin → exactly the wrong-code message, and nothing changes
 await p.evaluate(() => { window.WLLive = window.WLLive || {}; window.__realAdm = window.WLLive.isAdmin; window.WLLive.isAdmin = () => false; });
 const m1 = await red(CODE), g1 = await gear(); ok('a non-admin gets exactly “That code doesn’t work.”', m1 === 'That code doesn’t work.', m1); ok('…and nothing changes', JSON.stringify(g1) == JSON.stringify(g0));
 ok('…and a wrong code says the very same thing', (await red('definitely-not-a-code')) === m1);
 // the admin account
 await p.evaluate(() => { window.WLLive.isAdmin = () => true; });
 const m2 = await red(CODE), g2 = await gear(); ok('the admin gets the PURE message', m2 === '◇ Full PURE gear restored in every slot!', m2);
 ok('one PURE piece in every slot, all equipped at max level', g2.pure.join() == 'boots,gloves,hat,pack,scarf' && g2.eq.join() == 'boots,gloves,hat,pack,scarf', g2);
 ok('the PURE hat I already had was kept (not replaced)', await p.evaluate(() => window.Arcade._dbg.snow().PERM.eq.hat === window.__hat));
 ok('older pieces were cleared the normal PURE way, with their refund', g2.n == 5 && g2.frost >= g0.frost, [g0.n, g2.n, g0.frost, g2.frost]);
 ok('they are normal PURE items (same names pureFuse gives)', g2.names.every(n => /PURE/.test(n)), g2.names);
 ok('using it twice says it was already used', (await red(CODE)) === 'You already used that code.');
 // survives a reload
 await p.keyboard.press('Escape'); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(5500); await p.evaluate(app + '.open("snowball")'); await p.waitForTimeout(1500);
 const g3 = await gear(); ok('a reload keeps the PURE gear', g3.pure.length == 5 && g3.eq.length == 5, g3);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

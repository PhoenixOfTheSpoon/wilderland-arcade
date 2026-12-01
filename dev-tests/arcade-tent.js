// 16x: the Arcade Tent — Snowball's modes and Upgrades from inside the Kingdom
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await D('wm.adm.tutorial("skip"); d.W.met = 1'); const pan = () => D('const P = wm.dbg().p3.panel(); return P ? P().title : null'), rows = () => D('return wm.dbg().p3.panel()().rows.map(r => r.n)');
 await p.keyboard.press('6'); await p.waitForTimeout(300); ok('key 6 opens the Arcade Tent', (await pan()) == '🎪 The Arcade Tent', await pan()); const R = await rows(); ok('it lists the 3 modes, Upgrades, Loadout and Class', R.length == 6, R);
 await p.screenshot({path:__dirname + '/art/arcade-tent.png'}); await p.keyboard.press('e'); await p.waitForTimeout(200);
 const near = await D(`const T = wm.dbg().p3; d.p.x = 48.5*48; d.p.y = 104.5*48 + 40; d.update(.05); return 1`); await p.keyboard.press('e'); await p.waitForTimeout(300); ok('pressing E at the red tent opens it too', (await pan()) == '🎪 The Arcade Tent', await pan());
 const up = await D(`const X = wm.dbg().p3.X, a = X.arc; const before = a.ups()[0].lv; X.PERM ? 0 : 0; return [a.buy(a.ups()[0].k), before, a.cr()]`); ok('upgrades cannot be bought without ice crystals', up[0] === false, up);
 const up2 = await D(`const X = wm.dbg().p3.X; window.Arcade._dbg.snow().PERM.cr = 500; const a = X.arc, k = a.ups()[0].k, c = a.ups()[0].cost; const r = a.buy(k); return [r, a.ups()[0].lv, 500 - a.cr() == c]`); ok('…and can with them (level up, crystals spent)', up2[0] === true && up2[1] == 1 && up2[2], up2);
 await D('wm.dbg().p3.panel()().rows[0].fn()'); await p.waitForTimeout(1500);
 const st = await p.evaluate(() => { const S = window.Arcade._dbg.snow(); return {world:!!S.wm(), st:S.st, mode:S.mode}; }); ok('Play leaves the Kingdom and starts Endless Waves', !st.world && st.st == 'play' && st.mode == 'endless', st); await p.screenshot({path:__dirname + '/art/arcade-tent-play.png'});
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

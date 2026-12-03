// 24f: a new version reloads open tabs by itself (saving first): not in the middle of a game (unless 5 minutes pass), and only once per version per tab
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const mark = () => p.evaluate(() => { window.__still = 1; }); const reloaded = () => p.evaluate(() => !window.__still);
 await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(900); await p.evaluate(() => { const d = window.WLSugar._dbg(); d.startLevel(1, 'normal'); d.R.coins = 2468; });
 await mark(); await p.evaluate(app + `._newBuild = 'zz-test'; ` + app + `._newAt = Date.now(); ` + app + `.autoUpdate()`); await p.waitForTimeout(2600);
 ok('not reloaded while Sugar Siege is open', !(await reloaded()));
 await p.evaluate(() => window.WLSugar.close()); await p.evaluate(app + '.autoUpdate()'); await p.waitForTimeout(3500);
 ok('reloads by itself once the game is closed', await reloaded());
 await p.waitForTimeout(2500); await p.evaluate(app + '.openSugar()'); await p.waitForTimeout(900);
 let r = await p.evaluate(() => { const d = window.WLSugar._dbg(); return d.SV.run && d.SV.run.coins; }); ok('the Sugar Siege run survived the update reload', r == 2468, r);
 await mark(); await p.evaluate(() => window.WLSugar.close()); await p.evaluate(app + `._newBuild = 'zz-test'; ` + app + `._newAt = Date.now() - 400000; ` + app + `.autoUpdate()`); await p.waitForTimeout(3000);
 ok('a second time for the same version in this tab: no reload (no loops)', !(await reloaded()));
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();

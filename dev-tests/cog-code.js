// 32c: Cog Hollow "Code" button in the top bar; "cogcomeback" gives 500,000 coins and 100 research points once per save.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(200);
 ok('a Code button in the top bar', await E('!!document.querySelector("[data-b=code]")'));
 const before = await E('({c:WLCogX.K.G.coins||0, rp:WLCogX.K.G.rp||0})');
 const use = async code => { await E('document.querySelector("[data-b=code]").click()'); await p.waitForTimeout(200); await p.fill('[data-code=in]', code); await E('document.querySelector("[data-code=go]").click()'); await p.waitForTimeout(400); return E('document.querySelector("[data-code=msg]").textContent'); };
 let m = await use('nope'); ok('a wrong code is refused', /doesn/.test(m), m);
 m = await use('  CogComeBack '); const after = await E('({c:WLCogX.K.G.coins||0, rp:WLCogX.K.G.rp||0})');
 ok('the code gives 500,000 coins and 100 research points', after.c - before.c == 500000 && after.rp - before.rp == 100, {m, before, after});
 m = await use('cogcomeback'); const again = await E('({c:WLCogX.K.G.coins||0, rp:WLCogX.K.G.rp||0})'); ok('it works only once', /already/.test(m) && again.c == after.c, m);
 const saved = await E(app + '.P.gdata.cog.codes'); ok('the used code is in the save', saved && Object.keys(saved).length == 1, saved);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();

// 30u: Fishing Hole pearls are sqrt(coins / 100,000) all the way (Q176: no billion-coin limit); Wilds glow per kill grows with Wits (Q162).
const L = require('./lib.js'), fs = require('fs');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:900}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), F = 'Arcade._dbg.fishDeep';
 await W(4000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.open("fishing")'); await W(1500);
 const r = await E(`[5e4, 1e5, 1e9, 1e11, 1e15].map(v => { ${F}.setRun(v); return ${F}.pearls(); })`);
 ok('pearls: none under 100K coins, then the square root of coins / 100,000 with no limit (1e11 coins = 1,000 pearls, 1e15 = 100,000)', r.join() == '0,1,100,1000,100000', r);
 // Wilds: the glow added is the Wits-multiplied experience (checked in the source: gain() multiplies first, then adds to the lamp)
 const src = fs.readFileSync('the-wilds-play.js', 'utf8'), g = src.slice(src.indexOf('const gain = (xp, cin, x, y) =>'), src.indexOf('const gain = (xp, cin, x, y) =>') + 400);
 ok('Wilds: glow per kill uses the Wits-multiplied amount', g.indexOf('W.statMul(S.st.wits') > 0 && g.indexOf('W.statMul(S.st.wits') < g.indexOf('W.tiers.add(S, xp)'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();

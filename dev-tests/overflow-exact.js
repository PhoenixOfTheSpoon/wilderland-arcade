// 28l: Overflow counts every Rebirth your wealth pays for (it stopped at 10,000 but still spent everything); the bar says why a paid-for Rebirth waits
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 let r = await p.evaluate(() => { const W = window.WLP, brute = P => { const wl = W.wealthLog(P); let s = -Infinity, k = 0; while (k < 300000) { const c = W.needLogAt(P, P.rebirths + k), s2 = s == -Infinity ? c : W.ladd(s, c); if (s2 > wl + 1e-9) break; s = s2; k++; } return k; };
   return [[300, 303.5], [300, 1000], [200, 320], [0, 50], [260, 300]].map(([rb, lg]) => { const P = {rebirths:rb, tickets:0, cur:{lg}}; return [W.overflowN(P), brute(P)]; }); });
 ok('Overflow count is exact (same as adding up every price one by one)', r.every(([a, b2]) => a == b2), r);
 r = await p.evaluate(() => { const W = window.WLP, P = {rebirths:817454, tickets:0, cur:{lg:26*300 + 228.7}}, t0 = performance.now(), k = W.overflowN(P); return {k, ms:performance.now() - t0}; });
 ok("Jonah's case (Rebirth 817,454, 5.29e228 Infinity Tokens +19): more than the old 10,000 cap, instantly", r.k > 10000 && r.ms < 20, r);
 await p.evaluate(app + `.setP({rbPopOff:true, autoRb:true, rbEvery:0, rebirths:817454, ptree:{over1:true}, tickets:0, road:{v:1, got:{}}})`);
 await p.evaluate(app + `.setState({admin:true}); ` + app + `.setP({cur:{lg:${26*300 + 228.7}}})`); await p.waitForTimeout(400);
 r = await p.evaluate(() => document.body.innerText.match(/ADMIN MODE: no Rebirths/)); ok('admin mode: the bar says why it is not rebirthing', !!r, r);
 await p.evaluate(app + `.setState({admin:false}); ` + app + `.setP({autoRb:false})`); await p.waitForTimeout(300);
 r = await p.evaluate(() => document.body.innerText.match(/Auto Rebirth is off: press Rebirth/)); ok('auto off: says press Rebirth', !!r, r);
 const before = await p.evaluate(app + '.P.rebirths'); await p.evaluate(app + `.setP({autoRb:true}); ` + app + `._autoRbAt = 0; ` + app + `.checkRebirth()`); await p.waitForTimeout(1500);
 r = await p.evaluate(`({rb:${app}.P.rebirths, cur:${app}.P.cur})`); ok('the Rebirth uses all of it: ' + (r.rb - before) + ' Rebirths at once', r.rb - before > 10000, {gained:r.rb - before});
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();

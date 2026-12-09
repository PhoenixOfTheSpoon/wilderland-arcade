// 28t: admin mode only stops earning (Jonah, Dec 9: question 182, "they should work"): auto multipliers, Upgrade auto-buy and the Undo button work in admin mode.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), P = app + '.P';
 await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove()); ' + app + '.setState({admin:true}); ' + app + '.setP({tickets:1e6, mult:{}, autoMult:{u:1}})'); await W(300);
 await E(app + '.autoMultTick()'); await W(200); let r = await E('({t:' + P + '.tickets, m:Object.keys(' + P + '.mult || {}).length})'); ok('admin mode: auto multipliers spend tickets and buy', r.t < 1e6 && r.m > 0, r);
 await E(app + '.setP({tickets:1e6, autoMult:{}}); window.__ab = WLR.autobuyOn; WLR.autobuyOn = () => true'); await W(200);
 await E(app + '.autoBuyTick()'); await W(200); r = await E(P + '.tickets'); ok('admin mode: Upgrade auto-buy spends tickets', r < 1e6, r); await E('WLR.autobuyOn = window.__ab; ' + app + '.setP({rbAutoBuy:false})');
 await E(app + '.setP({tickets:500}); ' + app + '.undoMark({mult:{}}, "Test buy", 400)'); await W(300); ok('admin mode: the Undo button shows after a purchase', await E('!!document.querySelector(".wlq-undo")'));
 await E('document.querySelector(".wlq-undo").click()'); await W(300); r = await E(P + '.tickets'); ok('admin mode: Undo puts the tickets back', r == 900, r);
 ok('admin mode still earns nothing from play (stat() refuses)', await E('(()=>{ const a = ' + app + ', s0 = JSON.stringify(a.P.stats.sum || {}); a.stat("plays", 1, "add"); return JSON.stringify(a.P.stats.sum || {}) == s0; })()'));
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); if (fails) process.exitCode = 1; await b.close(); })();

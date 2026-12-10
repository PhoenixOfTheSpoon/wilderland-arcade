// 31i (WORK-QUEUE 12, Q178): auto-open capsules with a switch and a spending limit; the cabinet you played before keeps earning 5% of its best payout a minute.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, founderChk:1, tickets:1e7, earned:1e8, autoRb:false, rbPopOff:true}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P', W = ms => p.waitForTimeout(ms); await W(3000); await E('localStorage.setItem("wl-wn", WL_BUILD); document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E('WLP.autoCapTick(' + P + ')'); ok('OFF by default: nothing opens', r === null);
 r = await E('(()=>{ const P0 = {...' + P + ', capAuto:{on:true, id:"basic", lim:10}}, o = WLP.autoCapTick(P0); return {n:o.n, spent:P0.tickets - o.patch.tickets, lim:P0.tickets*.1}; })()');
 ok('ON, Basic, up to 10%: opens capsules for at most 10% of the tickets', r.n > 0 && r.spent <= r.lim + 1e-6, r);
 await E(app + '.setP({capAuto:{on:true, id:"basic", lim:5}})'); await W(5600); r = await E('({c:' + P + '.capsules || 0, t:' + P + '.tickets})'); ok('in the arcade it runs by itself every few seconds', r.c > 0, r);
 await E(app + '.setP({capAuto:{on:false}})');
 // keep earning
 await E(app + '.setP({bestPay:{snake:20000}})'); await E(app + '.open("snake")'); await W(800); await E(app + '.closeAll()'); await W(500); await E(app + '.open("pong")'); await W(800);
 await E(app + '._keT = Date.now() - 61000'); const t0 = await E(P + '.tickets'); await E(app + '.keepEarnTick()'); r = await E('({t:' + P + '.tickets, k:' + P + '.keepEarned})');
 ok('playing Pong after Snake: Snake pays 5% of its best payout for the minute (1,000)', r.k == 1000 && r.t - t0 >= 1000, {r, t0});
 await E(app + '.closeAll()'); await W(400); await E(app + '._keT = Date.now() - 61000'); const k1 = await E(P + '.keepEarned'); await E(app + '.keepEarnTick()'); ok('not while no game is open', (await E(P + '.keepEarned')) == k1);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();

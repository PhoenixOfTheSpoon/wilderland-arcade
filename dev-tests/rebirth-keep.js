// 31g (Jonah: "we go from 0 to rebirth and then we have no tickets"): a Rebirth keeps 10% of the wallet, never enough to pay the next Rebirth.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, founderChk:1, rebirths:3, tickets:2e16, earned:1e17, autoRb:false, rbPopOff:true}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), P = app + '.P'; await p.waitForTimeout(3500);
 let r = await E('(()=>{ const P0 = ' + P + ', rb = WLP.doRebirth(P0); return {need:WLP.rebirthNeed(P0), t0:P0.tickets, t:rb && rb.patch.tickets, kept:rb && rb.patch.rbKept}; })()');
 ok('a Rebirth with ' + 2e16 + ' tickets keeps 10% (2e15, plus any head start)', Math.abs(r.kept / (r.t0 * .1) - 1) < 1e-9 && r.t >= r.kept, r);
 r = await E('(()=>{ const P0 = {...' + P + ', tickets:1e30}, rb = WLP.doRebirth(P0), P2 = {...P0, ...rb.patch}; return {kept:rb.patch.rbKept || 0, can:WLP.canRebirth(P2)}; })()');
 ok('a huge wallet that would pay the next Rebirth keeps nothing extra (no chain of Rebirths)', !r.kept && !r.can, r);
 await E(app + '.setP({autoRb:true})'); await E(app + '.checkRebirth(true)'); await p.waitForTimeout(2500); r = await E('({rb:' + P + '.rebirths, t:' + P + '.tickets})');
 ok('a real Rebirth in the arcade leaves tickets to spend', r.rb == 4 && r.t >= 2e15, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();

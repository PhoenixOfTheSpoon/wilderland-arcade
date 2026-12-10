// 30t (Q161): Parachute levels above 5 (only 5 ever count) are refunded once as tickets; the level goes back to 5; a reload pays nothing more.
const L = require('./lib.js');
(async()=>{ let fails = 0; const ok = (n, c, v) => { if (!c) { fails++; process.exitCode = 1; } console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 { const {b,p,errs,app} = await L.start({save:{econV:5, achV:2, founderChk:1, tickets:1000, earned:1e6, upg:{bounce:{life:8, spring:2}}}}); const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms);
   await W(1500); const r = await E('({life:' + app + '.P.upg.bounce.life, spring:' + app + '.P.upg.bounce.spring, ref:' + app + '.P.chuteRefund, v:' + app + '.P.chuteV, t:' + app + '.P.tickets})');
   // 400 × 1.55^5, ^6, ^7 rounded to 2 figures: upgCost rounds each to 2 figures: 17,700 in all
   ok('8 Parachutes: back to 5, levels 6-8 refunded (17,700 tickets), other upgrades untouched', r.life == 5 && r.spring == 2 && r.ref == 17700 && r.v == 1 && r.t >= 1000 + 17700, r);
   await E(app + '.persist(true)'); await W(300); await p.reload(); await W(4000);
   const r2 = await E('({life:' + app + '.P.upg.bounce.life, v:' + app + '.P.chuteV, t:' + app + '.P.tickets})'); ok('after a reload nothing is paid again', r2.life == 5 && r2.v == 1 && Math.abs(r2.t - r.t) < 1000, {r2, before:r.t});
   const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); }
 { const {b,p,app} = await L.start({save:{econV:5, achV:2, founderChk:1, tickets:1000, earned:1e6, upg:{bounce:{life:3}}}}); await p.waitForTimeout(1500);
   const r = await p.evaluate('({life:' + app + '.P.upg.bounce.life, ref:' + app + '.P.chuteRefund || 0})'); ok('3 Parachutes: nothing changes', r.life == 3 && !r.ref, r); await b.close(); }
})();

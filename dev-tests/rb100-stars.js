// 31f (Q179): a flat +100 Golden Stars every 100 Rebirths (through WLU.onRebirth, so Overflow jumps count every hundred crossed).
const L = require('./lib.js');
(async()=>{ const {b,p,errs} = await L.start({}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.waitForTimeout(2500); const r = await p.evaluate(`(()=>{ const U = WLU, f = (a, b) => { const o = U.onRebirth({rebirths:a, stars:1000}, {rebirths:b, stars:1000}); return o && o.patch ? [o.patch.stars, o.patch.rb100, o.msgs.find(m => /100 REBIRTHS/.test(m)) || ''] : null; }; return {a:f(98, 99), b:f(99, 100), c:f(150, 420)}; })()`);
 ok('no stars between hundreds', !r.a || r.a[0] === undefined, r.a);
 ok('Rebirth 100: +100 Golden Stars, with a message', r.b && r.b[0] == 1100 && r.b[1] == 100 && /\+100 GOLDEN STARS/.test(r.b[2]), r.b);
 ok('Overflow from 150 to 420 crosses 200, 300 and 400: +300', r.c && r.c[0] == 1300, r.c);
 await b.close(); })();

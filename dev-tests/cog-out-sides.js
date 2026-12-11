// 31x (Jonah: "only coming out one side not the other and it's set to Any; make it so you can select multiple directions"): machines take turns between sides; several sides can be picked.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?'); await p.waitForTimeout(200);
 const run = os => E(`(()=>{ const K = WLCogX.K, G = K.G, D = K.DIRS, dir = (x, y) => D.findIndex(d => d[0] == x && d[1] == y), mk = (t, x, y, d, o) => { const b = Object.assign({t, x, y, d, items:[], inb:{}, out:[]}, o || {}); G.b[K.key(x, y)] = b; return b; };
   G.b = {}; const m = mk('chest', 5, 5, 0, {st:{}}); m.t = 'smelt'; m.out = []; ${os ? 'm.os = {iron_plate:' + JSON.stringify(os) + '};' : ''} const cs = {}; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dx, dy]) => { cs[dir(dx, dy)] = mk('chest', 5 + dx, 5 + dy, 0, {st:{}}); });
   for (let t = 0; t < 40; t++) { m.out.push('iron_plate'); WLCog._dbg.step(1/30); }
   return Object.fromEntries(Object.entries(cs).map(([d, c]) => [d, Object.values(c.st).reduce((a, v) => a + v, 0)])); })()`);
 let r = await run(null); ok('Any: every side gets its turn (not all out of one side)', Object.values(r).filter(v => v > 0).length == 4 && Math.max(...Object.values(r)) - Math.min(...Object.values(r)) <= 1, r);
 r = await run([0, 1]); ok('two sides picked (right and down): both get things, the others none', r[0] > 0 && r[1] > 0 && !r[2] && !r[3] && Math.abs(r[0] - r[1]) <= 1, r);
 r = await run(2); ok('an old save with one side still works', r[2] > 0 && !r[0] && !r[1] && !r[3], r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();

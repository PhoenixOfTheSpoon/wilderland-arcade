// 31v BUG FIX (Jonah: "splitter broken": a Splitter pointing down with the Assembler at its side): a splitter fed from a side sends things out of the other sides in turn; fed from behind it works as before.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500);
 const r = await E(`(()=>{ const K = WLCogX.K, G = K.G, D = K.DIRS, dir = (x, y) => D.findIndex(d => d[0] == x && d[1] == y), mk = (t, x, y, d, o) => { const b = Object.assign({t, x, y, d, items:[], inb:{}, out:[]}, o || {}); G.b[K.key(x, y)] = b; return b; };
   G.b = {}; const down = dir(0, 1), right = dir(1, 0);
   // a source at the LEFT of a splitter that points down; belts going right and down out of it, each into a chest
   const src = mk('chest', 4, 5, 0, {st:{}}); const sp = mk('split', 5, 5, down); const bR = mk('belt', 6, 5, right); const cR = mk('chest', 7, 5, 0, {st:{}}); const bD = mk('belt', 5, 6, down); const cD = mk('chest', 5, 7, 0, {st:{}});
   let inN = 0; for (let t = 0; t < 600; t++) { if (WLCogX.accept(sp, 'iron_plate', src)) inN++; K.step ? K.step(1/30) : WLCog._dbg.step(1/30); }
   const nR = Object.values(cR.st).reduce((a, v) => a + v, 0), nD = Object.values(cD.st).reduce((a, v) => a + v, 0);
   // an old-style splitter fed from behind with a machine at its side: the machine must NOT push into it
   G.b = {}; const up = dir(0, -1); const sp2 = mk('split', 5, 5, down); const beltIn = mk('belt', 5, 4, down); const side = mk('smelt', 4, 5, 0);
   const sideIn = WLCogX.accept(sp2, 'iron_plate', side);
   return {inN, nR, nD, sideIn}; })()`);
 ok('fed from the side, it takes things in', r.inN > 5, r);
 ok('and sends them out right AND down, taking turns', r.nR > 2 && r.nD > 2 && Math.abs(r.nR - r.nD) <= 2, r);
 ok('a splitter already fed from behind still refuses a machine at its side (old factories unchanged)', r.sideIn === false, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 3)); await b.close(); })();

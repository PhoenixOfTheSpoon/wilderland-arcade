// 32q: Super Assemblers research (100 points): every machine with a recipe works 3x as fast; Gatherers unchanged.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 320) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await p.waitForTimeout(2500); await p.keyboard.press('?');
 const r = await E(`(()=>{ const K = WLCogX.K, G = K.G, BD = K.BD, ms = Object.keys(BD).filter(t => BD[t].rec), mk = t => ({t, x:3, y:3, d:0, items:[], inb:{}, out:[], p:0}), sp = () => Object.fromEntries(ms.concat('gath').map(t => [t, WLCogX.spd(mk(t))]));
   const before = sp(); G.rp = 99; const no = WLCogX.research('super'); G.rp = 120; const yes = WLCogX.research('super'); const after = sp();
   return {n:ms.length, no, yes, rp:G.rp, all3:ms.every(t => Math.abs(after[t]/before[t] - 3) < 1e-9), gath:after.gath/before.gath, inList:WLCogX.RES.some(q => q.id == 'super' && q.rp == 100)}; })()`);
 ok('it costs 100 points, and after it every machine that makes something is 3x as fast; Gatherers stay the same', r.inList && /100/.test(r.no) && r.yes === '' && r.rp == 20 && r.n >= 15 && r.all3 && r.gath == 1, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();

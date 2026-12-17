// 35v+ (Dec 17 08:22 run, notes only): a DEV TOOL, not a pass / fail test. For the one-shots of the new levels (ids '1.1' ...).
//   node -r ./dev-tests/disk-serve.js dev-tests/lizard-vtry.js [aim=N] [var=file.json] <level index>...
// For each level (or each VARIANT in var=file.json, same format as dev-tests/lizard-oneshot.js: {"1.2":[{"n":"name","only":1,"dogs":[[x,y,z,kind]],
// "pcs":[...],"drop":[piece indexes]}]}) it runs aim=N AIMED random single shots (aimed() in lizard-search.js, seed 1) and, when one wins or no aim= is
// given, the PLAIN first-shot check: every kind of the bag, cannon at every dog / piece z (and each dog z +-0.5), turn 0, power .28 to 1 by .04, tap kinds
// also tapped at 0.6 s. plainN > 0 means an ordinary shot clears the level (Jonah's rule: it must not). Prints one JSON line a level / variant.
const L = require('./lib.js'), {SRC} = require('./lizard-search.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 const A = process.argv.slice(2), vf = A.find(a => /^var=/.test(a)), VAR = vf ? JSON.parse(require('fs').readFileSync(vf.slice(4), 'utf8')) : {};
 for (const i of A.filter(a => /^\d+$/.test(a)).map(Number)) { const id = await E(`WLLiz._dbg.LEVELS[${i}].id`);
  for (const v of (VAR[id] || [null])) { const r = await E(`(()=>{ ${SRC} const Lv = D.LEVELS[${i}], v = ${JSON.stringify(v)}; const keep = [Lv.pcs, Lv.dogs];
   if (v) { Lv.pcs = Lv.pcs.filter((q, k) => !(v.drop || []).includes(k)).concat(v.pcs || []); Lv.dogs = (v.only ? [] : Lv.dogs).concat(v.dogs || []); }
   const NA = ${Number((A.find(a => /^aim=/.test(a)) || 'aim=0').slice(4))}; let am = null; if (NA) { am = aimed(${i}, NA, 1); }
   const zs = [...new Set(Lv.dogs.concat(Lv.pcs).map(q => q[2]).concat(Lv.dogs.flatMap(q => [q[2] - .5, q[2] + .5])).map(z => Math.max(-6, Math.min(6, Math.round(z*2)/2))))], wins = []; let n = 0;
   if (!(am && !am.won)) for (const kd of [...new Set(Lv.q)]) for (const cz of zs) for (let pw = .28; pw <= 1.001; pw += .04) for (const tap of (D.KINDS[kd].tap ? [-1, .6] : [-1])) { n++; const s = [kd, cz, 0, Math.round(pw*100)/100, tap]; if (shot1(${i}, s)) { wins.push(s); } }
   Lv.pcs = keep[0]; Lv.dogs = keep[1]; return {id:Lv.id, v:v ? v.n : '', aimed:am && [am.won, am.wins], tries:n, plainWins:wins.slice(0, 4), plainN:wins.length}; })()`); console.log(JSON.stringify(r)); } }
 await b.close(); })();

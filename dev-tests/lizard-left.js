// 35z (Dec 17): a DEV TOOL, not a test: how many dogs (and WHICH, by index in the level's dogs list) are left after single shots. It shows which dog holds out.
//   node -r ./dev-tests/disk-serve.js dev-tests/lizard-left.js <level index> [n=200 seed=1]            aimed random shots, as aimed() in lizard-search.js
//   node -r ./dev-tests/disk-serve.js dev-tests/lizard-left.js <index> mode=grid shot=huge,1.35,-0.04,0.48,-1 [r=.2,.05,.04,.02,.03,.01]
//        a fine grid round one shot (r = cannon range, step, turn range, step, power range, step; default 315 shots)
//   var='{"only":1,"dogs":[[x,y,z,kind]],"pcs":[...],"drop":[k],"set":{"k":dog},"pset":{"k":piece},"q":["normal","split"]}' (q: the kinds aimed shots pick from) tries a level variant without editing lizard.js.
// Prints {hist: dogs left -> how many shots, best: the ten best shots with the dogs they left}. Run at most two tool processes at once (2 processors).
const L = require('./lib.js'), {SRC} = require('./lizard-search.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 const A = Object.fromEntries(process.argv.slice(2).map(a => a.includes('=') ? [a.split('=')[0], a.slice(a.indexOf('=')+1)] : ['idx', a]));
 const i = +A.idx, v = A.var ? JSON.parse(A.var) : null;
 const r = await E(`(()=>{ ${SRC} const Lv = D.LEVELS[${i}], v = ${JSON.stringify(v)}; const keep = [Lv.pcs, Lv.dogs, Lv.q];
  if (v) { Lv.pcs = Lv.pcs.filter((q, k) => !(v.drop || []).includes(k)).concat(v.pcs || []); Lv.dogs = (v.only ? [] : Lv.dogs).concat(v.dogs || []); if (v.set) for (const k in v.set) Lv.dogs[k] = v.set[k]; if (v.pset) for (const k in v.pset) Lv.pcs[k] = v.pset[k]; if (v.q) Lv.q = v.q; }
  const left = s => { shot1(${i}, s); const S = D.S(); return S.things.filter(t => t.kind == 'dog').map((t, k) => t.out ? -1 : k).filter(k => k >= 0); };
  const shots = []; const mode = '${A.mode || 'aim'}';
  if (mode == 'aim') { let sd = 1234567 + ${i}*7919 + ${+(A.seed||1)}*104729; const rnd = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
    const kinds = [...new Set(Lv.q)], marks = Lv.dogs.concat(Lv.pcs).map(q => q[2]);
    for (let k = 0; k < ${+(A.n||200)}; k++) { const kd = kinds[Math.floor(rnd()*kinds.length)], cz = Math.max(-6, Math.min(6, Math.round((marks[Math.floor(rnd()*marks.length)] + rnd()*2 - 1)*20)/20)), yaw = Math.round((rnd()*.2 - .1)*100)/100, pw = Math.round((.2 + rnd()*.8)*100)/100, tap = D.KINDS[kd].tap && rnd() < .7 ? Math.round((.2 + rnd()*1.4)*60)/60 : -1; shots.push([kd, cz, yaw, pw, tap < 0 ? -1 : Math.round(tap*1000)/1000]); } }
  else { const [kd, cz, yaw, pw, tap] = ${JSON.stringify((A.shot||'normal,0,0,.5,-1').split(','))}.map((x, k) => k ? +x : x);
    const R = ${A.r ? JSON.stringify(A.r.split(',').map(Number)) : '[.2,.05,.04,.02,.03,.01]'};
    for (let a = -R[0]; a <= R[0] + 1e-9; a += R[1]) for (let y = -R[2]; y <= R[2] + 1e-9; y += R[3]) for (let q = -R[4]; q <= R[4] + 1e-9; q += R[5]) shots.push([kd, Math.round((cz + a)*100)/100, Math.round((yaw + y)*100)/100, Math.round((pw + q)*100)/100, tap]); }
  const hist = {}, best = []; for (const s of shots) { const l = left(s); hist[l.length] = (hist[l.length] || 0) + 1; best.push([l.length, l.join(' '), s]); }
  best.sort((a, b) => a[0] - b[0]); Lv.pcs = keep[0]; Lv.dogs = keep[1]; Lv.q = keep[2]; return {id:Lv.id, n:shots.length, hist, best:best.slice(0, 10)}; })()`);
 console.log(JSON.stringify(r)); await b.close(); })();

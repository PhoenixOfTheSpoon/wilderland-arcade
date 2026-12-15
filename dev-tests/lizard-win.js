// 34w: a DEV TOOL, not a pass / fail test. `node -r ./dev-tests/disk-serve.js dev-tests/lizard-win.js 30 31` looks for a way to WIN each level index
// given, with that level's own bag in the bag's order: for every shot it tries the cannon lined up with each dog and each piece (yaw 0) at ten powers,
// keeps the shot that sends the most dogs home (then the most pieces broken), and goes on. It prints the shots it found. Greedy, so "not found" does
// not prove a level cannot be won; "won" proves it can. Split is tapped 0.6 s after firing.
const L = require('./lib.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 for (const i of process.argv.slice(2).map(Number)) { const r = await E(`(()=>{ const D = WLLiz._dbg, Lv = D.LEVELS[${i}];
   const sim = seq => { D.start(${i}); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); const S = D.S(); D.run(.5); let dogs1 = Lv.dogs.length, first = 0; for (const [kd, cz, pw] of seq) { S.cz = cz; S.kind = kd; if (!D.fire(0, pw)) break; let n = 0; while ((S.flying || S.calm < .8) && !S.over && n < 720) { D.run(1/60); n++; if (kd == 'split' && n == 36 && S.flying) D.power(); } if (!first) { first = 1; dogs1 = D.dogsLeft(); } if (S.over) break; } return {dogs:D.dogsLeft(), broken:S.broken | 0, over:S.over, left:S.left, dogs1}; };
   const zs = [...new Set(Lv.dogs.concat(Lv.pcs).map(q => Math.max(-6, Math.min(6, Math.round(q[2]*2)/2))))], seq = []; let res = null, one = false;
   for (const kd of Lv.q) { let best = null; for (const cz of zs) for (let pw = .28; pw <= 1.001; pw += .08) { const r = sim(seq.concat([[kd, cz, pw]])); if (!best || r.dogs < best.r.dogs || (r.dogs == best.r.dogs && r.broken > best.r.broken)) best = {r, s:[kd, cz, Math.round(pw*100)/100]}; if (r.over == 'won') break; } seq.push(best.s); res = best.r; if (seq.length == 1 && res.over == 'won') one = true; if (res.over == 'won') break; }
   return {id:Lv.id, n:Lv.n, bag:Lv.lz, dogs:Lv.dogs.length, won:res.over == 'won', shots:seq.length, left:res.left, dogsLeft:res.dogs, oneShot:one, seq}; })()`); console.log(JSON.stringify(r)); }
 await b.close(); })();

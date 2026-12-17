// D0b tool (not pass/fail), Dec 17: a quicker greedy win search for the big Dogmageddon levels (bags of 9 or 10).
// Differences from lizard-fsearch.js: the cannon places are the z of the dogs STILL LEFT (not all dogs), the powers include fine lobs
// (.58 .6 .64 .66) for dogs far back, and a shot is taken at once when it sends 2 or more dogs home (or wins), so far fewer tries are played.
// node -r ./dev-tests/disk-serve.js dev-tests/lizard-fsearch2.js 9 [full]   (one level index a process; prints one JSON line a level;
// 'full' tries every place and power before each shot, like lizard-fsearch.js, slower)
const L = require('./lib.js');
const SRC = `const D = WLLiz._dbg;
 const sim = (i, seq) => { D.start(i); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); const S = D.S(); S.god = 1; D.run(.5); for (const [kd, cz, pw, wait] of seq) { if (wait) D.run(wait); S.cz = cz; S.kind = kd; if (!D.fire(0, pw)) break; let n = 0; while ((S.flying || S.calm < .8) && !S.over && n < 330) { D.run(1/60); n++; if (kd == 'split' && n == 36 && S.flying) D.power(); } if (S.over) break; }
   const left = S.things.filter(t => t.kind == 'dog' && !t.out).map(t => [t.body.position.x, t.body.position.z]); return {dogs:D.dogsLeft(), at:left, broken:S.broken | 0, over:S.over, left:S.left, stars:S.end ? S.end[1] : 0}; };
 const fsearch = i => { const Lv = D.LEVELS[i], waits = Lv.pcs.some(q => q[9]) ? [0, 1.2] : [0], seq = []; let res = sim(i, []), tries = 1;
   for (const kd of Lv.q) { const zs = [...new Set(res.at.map(q => Math.max(-6, Math.min(6, Math.round(q[1]*2)/2))).concat([0]))]; let best = null;
     outer: for (const wait of waits) for (const cz of zs) for (const pw of [.3, .38, .46, .56, .58, .6, .62, .64, .66, .7, .86]) { const r = sim(i, seq.concat([[kd, cz, pw, wait]])); tries++;
       if (!best || r.dogs < best.r.dogs || (r.dogs == best.r.dogs && r.broken > best.r.broken)) best = {r, s:[kd, cz, pw, wait]}; if (r.over == 'won' || (!window.__full && res.dogs - r.dogs >= 2)) break outer; }
     seq.push(best.s); res = best.r; if (res.over == 'won') break; }
   return {id:Lv.id, bag:Lv.lz, dogs:Lv.dogs.length, won:res.over == 'won', shots:seq.length, left:res.left, stars:res.stars, tries, seq, dogsAt:res.at}; };`;
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:800,height:500}}}); const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await p.waitForTimeout(4000);
 await E(SRC + '; window.__fs = fsearch; window.__full = ' + (process.argv[3] == 'full' ? 1 : 0) + ';'); for (const i of process.argv[2].split(',').map(Number)) { const t0 = Date.now(); const r = await E(`window.__fs(${i})`); r.sec = Math.round((Date.now() - t0)/1000); console.log(JSON.stringify(r)); }
 await b.close(); })();

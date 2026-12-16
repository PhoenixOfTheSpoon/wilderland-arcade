// L6 (35b), aimed mode and variants added in L6b (35c): a DEV TOOL, not a pass / fail test.
//   node -r ./dev-tests/disk-serve.js dev-tests/lizard-oneshot.js <tries> [aimed] [seed=N] [var=file.json] [search] <level index>...
// measures how RARE a one-shot win is in each level: it fires <tries> random single shots (a kind drawn from the level's own bag, tap kinds tapped
// 0.2 to 1.6 s after firing or left to go off on the hit) from a fresh level each time and counts the ones that send EVERY dog home.
// WIDE (the default): the cannon anywhere from -6 to 6, a turn of -0.45 to 0.45, power 0.15 to 1: most of these miss everything.
// AIMED (L6b): what a player who is TRYING does: the cannon within 1 of a dog or a piece (picked at random), a turn of -0.1 to 0.1, power 0.2 to 1.
//   Jonah's rule (Dec 15): a one-shot must exist in every level and be found in "well under 2%" of tries: the AIMED number is the one to hold to it.
// seed=N changes the random numbers (a run with the same seed repeats). var=file.json tries level VARIANTS without editing lizard.js: the file is
//   {"1-1":[{"n":"name","dogs":[[x,y,z,kind]],"pcs":[[x,y,z,w,h,d,material,weak]],"drop":[piece indexes to leave out]}]}; each is measured in turn.
// search also runs the greedy win search on each (shots it needs, and whether its plain first shot wins alone).
// It prints the count and up to three winning shots [kind, cannon z, turn, power, tap time or -1].
const L = require('./lib.js'), {SRC} = require('./lizard-search.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 const A = process.argv.slice(2), N = Number(A[0]) || 300, aimed = A.includes('aimed'), srch = A.includes('search'), seed = Number((A.find(a => /^seed=/.test(a)) || 'seed=0').slice(5)), vf = A.find(a => /^var=/.test(a)), VAR = vf ? JSON.parse(require('fs').readFileSync(vf.slice(4), 'utf8')) : {};
 for (const i of A.slice(1).filter(a => /^\d+$/.test(a)).map(Number)) { const id = await E(`WLLiz._dbg.LEVELS[${i}].id`);
  for (const v of (VAR[id] || [null])) { const r = await E(`(()=>{ ${SRC} const Lv = D.LEVELS[${i}], v = ${JSON.stringify(v)}; const keep = [Lv.pcs, Lv.dogs];
   if (v) { Lv.pcs = Lv.pcs.filter((q, k) => !(v.drop || []).includes(k)).concat(v.pcs || []); Lv.dogs = (v.only ? [] : Lv.dogs).concat(v.dogs || []); }
   let sd = 1234567 + ${i}*7919 + ${seed}*104729; const rnd = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
   const kinds = [...new Set(Lv.q)], wins = [], marks = Lv.dogs.concat(Lv.pcs).map(q => q[2]); let n = 0;
   for (let k = 0; k < ${N}; k++) { const kd = kinds[Math.floor(rnd()*kinds.length)], cz = ${aimed} ? Math.max(-6, Math.min(6, Math.round((marks[Math.floor(rnd()*marks.length)] + rnd()*2 - 1)*20)/20)) : Math.round((rnd()*12 - 6)*4)/4, yaw = ${aimed} ? Math.round((rnd()*.2 - .1)*100)/100 : Math.round((rnd()*.9 - .45)*100)/100, pw = ${aimed} ? Math.round((.2 + rnd()*.8)*100)/100 : Math.round((.15 + rnd()*.85)*100)/100, tap = D.KINDS[kd].tap && rnd() < .7 ? Math.round((.2 + rnd()*1.4)*60) : -1;
     D.start(${i}); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); const S = D.S(); S.god = 1; D.run(.5); S.cz = cz; S.kind = kd; if (!D.fire(yaw, pw)) continue; let f = 0; while ((S.flying || S.calm < .8) && !S.over && f < 720) { D.run(1/60); f++; if (f == tap && S.flying) D.power(); }
     if (S.over == 'won' || !D.dogsLeft()) { n++; if (wins.length < 3) wins.push([kd, cz, yaw, pw, tap < 0 ? -1 : Math.round(tap/60*100)/100]); } }
   const out = {id:Lv.id, v:v ? v.n : '', bag:Lv.lz, dogs:Lv.dogs.length, aimed:${aimed}, tries:${N}, oneShots:n, pct:Math.round(n/${N}*1000)/10, wins};
   if (${srch}) { const s = search(${i}); out.search = {won:s.won, shots:s.shots, plainOneShot:s.oneShot, seq:s.seq}; }
   Lv.pcs = keep[0]; Lv.dogs = keep[1]; return out; })()`); console.log(JSON.stringify(r)); } }
 await b.close(); })();

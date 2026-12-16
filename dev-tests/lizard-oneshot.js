// L6 (35b): a DEV TOOL, not a pass / fail test. `node -r ./dev-tests/disk-serve.js dev-tests/lizard-oneshot.js <tries> <level index>...` measures how
// RARE a one-shot win is in each level: it fires <tries> random single shots (a kind drawn from the level's own bag, the cannon anywhere from -6 to 6,
// a turn of -0.45 to 0.45, power 0.15 to 1, tap kinds tapped 0.2 to 1.6 s after firing or left to go off on the hit) from a fresh level each time and
// counts the ones that send EVERY dog home. The random numbers are seeded, so a run repeats. Jonah's rule (Dec 15): a one-shot must exist in every
// level and be found in well under 2% of tries. It prints the count and up to three winning shots [kind, cannon z, turn, power, tap time or -1].
const L = require('./lib.js');
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:900,height:600}}}); const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await W(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 const N = Number(process.argv[2]) || 300;
 for (const i of process.argv.slice(3).map(Number)) { const r = await E(`(()=>{ const D = WLLiz._dbg, Lv = D.LEVELS[${i}]; let sd = 1234567 + ${i}*7919; const rnd = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
   const kinds = [...new Set(Lv.q)], wins = []; let n = 0;
   for (let k = 0; k < ${N}; k++) { const kd = kinds[Math.floor(rnd()*kinds.length)], cz = Math.round((rnd()*12 - 6)*4)/4, yaw = Math.round((rnd()*.9 - .45)*100)/100, pw = Math.round((.15 + rnd()*.85)*100)/100, tap = D.KINDS[kd].tap && rnd() < .7 ? Math.round((.2 + rnd()*1.4)*60) : -1;
     D.start(${i}); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); const S = D.S(); S.god = 1; D.run(.5); S.cz = cz; S.kind = kd; if (!D.fire(yaw, pw)) continue; let f = 0; while ((S.flying || S.calm < .8) && !S.over && f < 720) { D.run(1/60); f++; if (f == tap && S.flying) D.power(); }
     if (S.over == 'won' || !D.dogsLeft()) { n++; if (wins.length < 3) wins.push([kd, cz, yaw, pw, tap < 0 ? -1 : Math.round(tap/60*100)/100]); } }
   return {id:Lv.id, bag:Lv.lz, dogs:Lv.dogs.length, tries:${N}, oneShots:n, pct:Math.round(n/${N}*1000)/10, wins}; })()`); console.log(JSON.stringify(r)); }
 await b.close(); })();

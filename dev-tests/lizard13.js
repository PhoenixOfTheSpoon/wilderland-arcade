// D0b (Dec 17): THREE STARS ARE REACHABLE in the five levels the 35p search did not win (1.5, 2.5, 4.5, 5.1, 5.5). Each line below was found by
// dev-tests/lizard-fsearch2.js (or lizard-fsearch.js) and is replayed here with the level's own bag, the cannon turned 0. The physics differs a
// little from run to run (35b note 5), so when the exact line does not give 3 stars the last shot is tried again with the power a little up or down.
// node -r ./dev-tests/disk-serve.js dev-tests/lizard13.js [ids]   (default: all five)
const L = require('./lib.js');
const LINES = require('./lizard-dlines.json');
const SRC = `const D = WLLiz._dbg;
 window.__sim = (i, seq) => { D.start(i); const g = document.querySelector('[data-lz=gotit]'); g && g.click(); const S = D.S(); S.god = 1; D.run(.5); for (const [kd, cz, pw, wait] of seq) { if (wait) D.run(wait); S.cz = cz; S.kind = kd; if (!D.fire(0, pw)) break; let n = 0; while ((S.flying || S.calm < .8) && !S.over && n < 330) { D.run(1/60); n++; if (kd == 'split' && n == 36 && S.flying) D.power(); } if (S.over) break; }
   let n = 0; while (!S.end && S.over && n < 400) { D.run(1/60); n++; } return {dogs:D.dogsLeft(), over:S.over, left:S.left, stars:S.end ? S.end[1] : 0, par:D.LEVELS[i].par, need3:D.LEVELS[i].need3, bag:D.LEVELS[i].lz}; };`;
(async()=>{ const {b,p,app} = await L.start({ctx:{viewport:{width:800,height:500}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 420) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await p.waitForTimeout(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: this test browser could not start WebGL'); await b.close(); return; }
 await E(SRC); const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(LINES);
 for (const id of ids) { const i = await E(`WLLiz._dbg.LEVELS.findIndex(L => L.id == '${id}')`), seq = LINES[id]; let r = await E(`__sim(${i}, ${JSON.stringify(seq)})`), how = 'exact';
   for (const d of [.02, -.02, .04, -.04]) { if (r.over == 'won' && r.stars == 3) break; const s2 = seq.map(q => q.slice()); s2[s2.length - 1][2] = +(s2[s2.length - 1][2] + d).toFixed(2); r = await E(`__sim(${i}, ${JSON.stringify(s2)})`); how = 'last power ' + (d > 0 ? '+' : '') + d; }
   ok(id + ': the line of ' + seq.length + ' shots wins with 3 stars (par ' + r.par + ', keep ' + r.need3 + ' of ' + r.bag.length + ')', r.over == 'won' && r.stars == 3 && seq.length <= r.par, Object.assign(r, {how})); }
 await b.close(); })();

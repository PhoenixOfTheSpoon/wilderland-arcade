// 24e: the Foundry moulds (Warm Below): every step of the order blinks on its own, so repeated moulds are clear, and copying what you saw wins
const L = require('./lib.js');
(async()=>{ const {b, p, errs, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await world();
 const r = await p.evaluate(async () => { const A = window.Arcade, UI = A.snowBelowUI, real = Math.random, out = [];
   for (let trial = 0; trial < 3; trial++) { let won = null; Math.random = trial == 0 ? (() => 0.3) : real;   // trial 0: every step is the same mould (the old bug)
     const G = UI.moulds(false, w => { won = w; }); let wrong = 0, rounds = 0, blinks = [];
     while (G === UI.cur() && G._st() != 'win' && rounds < 6) {
       const seen = []; let prev = -1, n = 0; while (G._st() != 'in' && n++ < 3000) { G.update(1/60); const l = G._lit(); if (l >= 0 && prev < 0) seen.push(l); prev = l; }
       blinks.push(seen.length); const lv0 = G._lv(); seen.forEach(m => G.key({0:'U', 1:'R', 2:'D', 3:'L'}[m], true)); rounds++;
       if (G._st() == 'win') break; if (G._lv() == lv0) wrong++; await new Promise(r => setTimeout(r, 950)); }
     out.push({blinks, wrong, st:G._st()}); try { UI.close(false); } catch (e) {} await new Promise(r => setTimeout(r, 50)); }
   Math.random = real; return out; });
 ok('Foundry moulds: copying the blinks you saw is accepted (incl. the same mould 3-5 times in a row)', r.every(x => x.st == 'win' && x.wrong == 0 && JSON.stringify(x.blinks) == '[3,4,5]'), r);
 await p.evaluate(() => { const UI = window.Arcade.snowBelowUI; UI.moulds(false, () => {}); }); await p.waitForTimeout(1700); await p.screenshot({path:'dev-tests/art/foundry-moulds.png'});
 ok('no page errors', !errs.filter(e => !/Failed to load|ERR_FAILED/.test(e)).length, errs.slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); })();

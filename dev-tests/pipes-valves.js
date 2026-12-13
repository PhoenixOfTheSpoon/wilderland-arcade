// 33d: Stream Fixer valves can only be opened / closed, never turned, so they must never be scrambled (levels were impossible about half the time a valve appeared).
const L = require('./lib.js');
(async () => { const {b, p, errs, app} = await L.start({}); let bad = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' → ' + JSON.stringify(x).slice(0, 300) : '')); if (!c) bad++; };
  await p.evaluate(app + '.open("pipes")'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const D = window.Arcade._dbg.pipes; let valves = 0, wrong = 0, unsolved = [];
    for (let lv = 1; lv <= 60; lv++) { D().make(lv); const d = D(); for (const row of d.T) for (const Ti of row) if (Ti.k == 'valve') { valves++; if (Ti.m != Ti.sol) wrong++; }
      // play it the way a player can: turn every turnable pipe to its answer, open every valve; valves are never turned
      for (const row of d.T) for (const Ti of row) { if (Ti.k == 'valve') Ti.open = true; else Ti.m = Ti.sol; } const f = d.compute(); if (!f.done) unsolved.push(lv); }
    return {valves, wrong, unsolved}; });
  ok('levels 1-60 have valves to test', r.valves > 10, r); ok('no valve starts facing the wrong way', r.wrong == 0, r); ok('every level 1-60 can be finished without turning a valve', r.unsolved.length == 0, r);
  const real = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', real.length == 0, real); await b.close(); process.exit(bad ? 1 : 0); })();

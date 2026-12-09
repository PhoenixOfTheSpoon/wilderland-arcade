// Monty's Mountains jump (27n, Jonah: "can't jump" at 1771 m on Old Crown with Crown Boots). Jump height must not depend on the frame rate,
// and the ledge above 1770 m on Old Crown (a 97 px gap) must be reachable with Crown Boots even on a slow 20 fps frame.
const L = require('./lib.js'); const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
(async () => { const {b, p, errs, app} = await L.start({}); const w = ms => p.waitForTimeout(ms), ev = s => p.evaluate(s), d = 'WLMonty._dbg()';
  await ev(app + '.openLearn()'); await w(1500); await ev('document.querySelector(".wll-play").click()'); await w(2500);
  const snap = () => ev('(()=>{ const S = ' + d + '.S; return JSON.stringify([S.best, S.top, S.bag, S.gear, S.rest, S.got]); })()'); await ev(d + '.paused = true'); const bag0 = await snap();
  const res = await ev('(()=>{ const W = window.WLMonty; if (!W._jumpTest) return null; return [60, 30, 20].map(f => W._jumpTest(4, f)); })()');
  ok(Array.isArray(res) && res.every(r => r && r.landed == 1819), 'Crown Boots land on the 1819 m ledge from 1770 m at 60, 30 and 20 fps (' + JSON.stringify(res) + ')');
  const h = await ev('(()=>{ const W = window.WLMonty; return [0,1,2,3,4].map(b => [60, 20].map(f => Math.round(W._jumpTest(b, f, true).peak))); })()');
  ok(h.every(([a, c]) => Math.abs(a - c) <= 1), 'jump height is the same at 60 and 20 fps (' + JSON.stringify(h) + ')');
  ok(h[0][0] < 44 && h[1][0] < 62 && h[2][0] < 78 && h[3][0] < 90, 'each pair of boots still falls short of the next half (gates kept)');
  ok(await snap() == bag0, 'the test jumps change nothing in the saved climb');
  const E = errs.filter(e => !/Failed to load resource/.test(e)); ok(!E.length, 'no page errors' + (E.length ? ': ' + E.slice(0, 3).join(' | ') : ''));
  await b.close(); })();

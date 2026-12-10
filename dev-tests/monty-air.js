// 30o Monty's Mountains (Jonah: air ran out too slowly; far too many rest points): one rest ledge every quarter of each mountain,
// the air runs out faster, and every stretch between two rests can still be climbed on one bottle (a careful climber, not a perfect one).
const L = require('./lib.js'); const ok = (c, m, v) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); if (!c) process.exitCode = 1; };
(async () => { const {b, p, errs, app} = await L.start({}); const w = ms => p.waitForTimeout(ms), ev = s => p.evaluate(s), d = 'WLMonty._dbg()';
  await ev(app + '.openLearn()'); await w(1500); await ev('document.querySelector(".wll-play").click()'); await w(2500); await ev(d + '.paused = true');
  const r = await ev(`(()=>{ const D = ${d}, out = {}; for (const n of [1, 2, 3, 4]) { const Lm = D.build(n), rests = Lm.led.filter(o => o.rest && !o.top).map(o => Math.round(o.y/2));
      // walk to line up (centre to centre, minus what the two ledges overlap) + 0.7 s for each jump, times 1.25 for a careful climber
      let worst = 0, need = 0, airS = 0; const bottle = n == 4 ? 160 : 100;
      for (let i = 1; i < Lm.led.length; i++) { const a = Lm.led[i-1], c = Lm.led[i]; if (a.rest || a.base) { need = 0; airS = 0; }
        const dx = Math.max(0, Math.abs((a.x + a.w/2) - (c.x + c.w/2)) - (a.w + c.w)/2 + 20), t = 1.25*(dx/D.SPEED + .7); need += t;
        // air used on this step at this height, with the real drain (the dbg airDrain uses the open mountain, so scale by the stretch)
        airS += t * D.AIRD(n, c.y/2, Lm); worst = Math.max(worst, airS/bottle); }
      out[n] = {rests, seg:Lm.seg, worst:+worst.toFixed(2)}; } return out; })()`.replace('D.AIRD(n, c.y/2, Lm)', '(100 / (Math.max(6, Lm.seg) * (2.2 - .6*Math.min(1, (c.y/2)/Lm.Mt.top))))'));
  ok([1, 2, 3, 4].every(n => r[n].rests.length == 3), 'every mountain has 3 rest ledges (about one every quarter), not one every 150 m', Object.fromEntries([1,2,3,4].map(n => [n, r[n].rests])));
  ok([1, 2, 3, 4].every(n => r[n].worst < .9), 'a careful climber reaches every next rest on one bottle (Old Crown with the Bigger Air Bottle), with air to spare', Object.fromEntries([1,2,3,4].map(n => [n, r[n].worst])));
  const dr = await ev(`(()=>{ const D = ${d}; return [100, 400, 700].map(a => +D.airDrain(a).toFixed(2)); })()`);
  ok(dr.every((x, i) => x > (1 + [100, 400, 700][i]/400)), 'on Greenfoot Hill the air drains faster than before at every height', {now:dr, before:[1.25, 2, 2.75]});
  const st = await ev(`(()=>{ const D = ${d}; return {rest:D.S.rest, isRest:!!(D.L.led[D.S.rest|0].rest || D.L.led[D.S.rest|0].base)}; })()`); ok(st.isRest, 'the saved rest ledge is a real rest ledge', st);
  const E = errs.filter(e => !/Failed to load resource/.test(e)); ok(!E.length, 'no page errors' + (E.length ? ': ' + E.slice(0, 3).join(' | ') : ''));
  await b.close(); })();

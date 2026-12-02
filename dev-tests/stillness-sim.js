// The Stillness fight-length sim (reports only; changes nothing). Like ascended-sim.js: max PURE gear, perfect dodging (immortal), 1.6 throws/s.
// Starts the Stillness in a fresh run at phase 1 and again at phase 5 (no puzzle shield), measures health lost per second over 20 s, at Calm and the
// top Threat tier and at the tier your gear would normally be at; fight length = max health / that rate, plus the time its mechanics take.
const L = require('./lib.js');
;(async () => { const {b, p, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); await world();
  await p.evaluate(() => window.Arcade._dbg.snow().givePure()); const out = [];
  for (const [tn, tier] of [['Calm', 0], ['matching your gear', -1], ['top tier', 99]]) {
    await p.evaluate(t => { const wm = window.Arcade._dbg.snow().wm(); wm.adm.threat(t == 99 ? wm.dbg().p3.THR.length - 1 : t); }, tier);
    await D('window.Arcade.snowBelow.adm.act(5); window.Arcade.snowBelow.S().ph = 0; window.Arcade.snowBelowBoss.start(5); for (let i = 0; i < 200; i++) wm.frame(.0167);');
    await D('window.Arcade.immortal = true');
    const s0 = await D('const B = window.Arcade.snowBelowBoss.adm.boss(); return B ? {max:B.max, ph:B.ph, thr:d.p3.thr(), ham:d.p.max} : null'); if (!s0) { out.push(tn + ': did not start'); continue; }
    let lost = 0, hits = 0, last = await D('return window.Arcade.snowBelowBoss.adm.boss().hp');
    for (let i = 0; i < 32; i++) { await D('const B = window.Arcade.snowBelowBoss.adm.boss(); if (B) { d.p.ammo = Math.max(d.p.ammo, 3); d.p3.throwAt(B.x, B.y, .7); } for (let k = 0; k < 37; k++) wm.frame(.0167);'); const h = await D('const B = window.Arcade.snowBelowBoss.adm.boss(); return B ? B.hp : null'); if (h == null) break; if (h < last) { lost += last - h; hits++; } last = h; }
    const dps = lost/20, mins = dps > 0 ? s0.max/dps/60 : Infinity;
    out.push(`${tn} (Threat ${s0.thr}): ${Math.round(s0.max).toLocaleString()} health · ${hits} hits in 20 s · ${Math.round(dps)}/s with max PURE → ${isFinite(mins) ? mins.toFixed(1) : '∞'} min of damage + about 2 min of puzzles, breathers and casts`);
    await D('window.Arcade.immortal = false; const G = d.SG(); if (G && G.leaveRun) G.leaveRun(); for (let i = 0; i < 30; i++) wm.frame(.0167);'); }
  console.log(out.join('\n')); await b.close(); })();

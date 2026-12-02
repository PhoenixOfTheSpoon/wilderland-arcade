// P1e: Gecko God Ascended fight-length sim (reports only; never changes Jonah's numbers).
// Max PURE gear, "perfect dodging" (immortal: no hits taken, so no vampire heal), 1.6 throws/s at the boss (the balance file's hitsPerSec).
// Measures boss health lost per second over 20 s, at Threat 1 (Calm) and the top tier, then fight length = max health / that rate.
// Also: one hit of each size vs your max hearts (how many hits until a knockout if you do NOT dodge).
const L = require('./lib.js');
;(async () => { const {b, p, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); await world();
  await p.evaluate(() => { const sn = window.Arcade._dbg.snow(); sn.givePure(); }); await D('d.W.respAt = "arena"; d.W.ggAscOff = 0');
  const ST = 'const ST = window.Arcade.SAGA.story; ';
  const skip = async () => { for (let i = 0; i < 60; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(20); } };
  const out = [];
  for (const [tn, tier] of [['Calm (Threat 1)', 0], ['top tier', 99]]) {
    await p.evaluate(t => window.Arcade._dbg.snow().wm().adm.threat(t == 99 ? (window.Arcade._dbg.snow().wm().dbg().p3.THR.length - 1) : t), tier);
    await D('SG.leave && SG.leave(); d.W.bhp = {}; d.W.bhm = {}; d.W.bph = {}');
    await D(ST + 'ST.adm.god(4)'); await skip(); let ok = false;
    for (let i = 0; i < 40 && !ok; i++) { await p.waitForTimeout(150); await skip(); ok = await D('const B = d.bossNow(); return !!(B && B.k == "geckogod")'); if (!ok) await D('d.p.y -= 30'); }
    if (!ok) { out.push(tn + ': fight did not start'); continue; }
    await D('window.Arcade.immortal = true');
    const s0 = await D('const B = d.bossNow(); return {max:B.max, hp:B.hp, ph:B.ph, np:B.phases, thr:d.p3.thr(), ham:d.p.max}');
    const hit = await D('window.Arcade.immortal = false; d.p.inv = 0; d.p.shieldT = 0; d.p.hp = d.p.max; const h = d.p.hp; d.p3.hurtMe(2); const l = h - d.p.hp; d.p.hp = d.p.max; d.p.inv = 0; d.p3.hurtMe(5); const l2 = d.p.max - d.p.hp; d.p.hp = d.p.max; window.Arcade.immortal = true; return [l, l2]');
    const h0 = await D('return d.bossNow().hp'); const T = 20; let lost = 0, last = h0, hits = 0, dry = 0; const ar = await D('return [d.p3.X.armM(), d.p.ammo, d.p.maxAmmo || null, d.p3.gearScore ? d.p3.gearScore() : null]');
    for (let i = 0; i < T*1.6; i++) { dry += await D('const B = d.bossNow(); if (!B) return 0; const a = d.p.ammo; d.p3.throwAt(B.x, B.y, .7); return d.p.ammo < a ? 0 : 1'); await p.waitForTimeout(625); await skip();
      const h = await D('const B = d.bossNow(); return B ? B.hp : null'); if (h == null) break; if (h < last) { lost += last - h; hits++; } last = h; }
    const dps = lost/T, mins = dps > 0 ? s0.max/dps/60 : Infinity;
    out.push(`[armM ${ar[0].toFixed ? ar[0].toFixed(2) : ar[0]}, ammo ${ar[1]}, gear score ${ar[3]}, ${hits} hits landed, ${dry} throws with no snowball, avg hit ${hits ? Math.round(lost/hits) : 0}] ` + `${tn} (Threat ${s0.thr}): boss ${Math.round(s0.max).toLocaleString()} health, ${s0.np} phases · you deal ${Math.round(dps)}/s with max PURE → about ${isFinite(mins) ? mins.toFixed(1) + ' min' : 'never'} of perfect dodging · his small hit takes ${hit[0]} of your ${s0.ham} hearts, a big one ${hit[1]} (knockout after ${Math.ceil(s0.ham/Math.max(1, hit[1]))} big hits)`);
  }
  console.log(out.join('\n')); await b.close(); })();

// 36n (Jonah Dec 17: "upgrades are boring and getting coins are slow"): wins pay about 4x (40 a new star, 100 for a first win, 20 a dog, 10 a lizard left,
// 1 a broken piece up to 30), two new upgrades: Lucky Dogs (+25% coins a level) and Bigger Blasts (Explode and barrels 15% wider a level).
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1100,height:700}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 400) : '')); };
 const E = s => p.evaluate(s); await p.waitForTimeout(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openLiz()'); await p.waitForTimeout(4000);
 if (!(await E('!!(WLLiz._dbg.S() && WLLiz._dbg.S().world)'))) { console.log('SKIPPED: no WebGL'); await b.close(); return; }
 const win = luck => E(`(()=>{ const D = WLLiz._dbg, S = D.S(); S.sv.up = S.sv.up || {}; S.sv.up.luck = ${luck}; delete S.sv.stars['1.1']; D.start(0); D.run(.3); const c0 = S.sv.coins; D.knockAll(); D.run(.2); let n = 0; while (!S.over && n < 600) { D.run(1/60); n++; } return {over:S.over, gain:S.sv.coins - c0, dogs:D.LEVELS[0].dogs.length, left:S.left, broken:S.broken | 0}; })()`);
 const a = await win(0), c = await win(2);
 ok('a first 3-star win of 1.1 pays 3x40 + 100 + 20 a dog + 10 a lizard left + broken pieces', a.over == 'won' && a.gain == 120 + 100 + 20*a.dogs + 10*a.left + Math.min(30, a.broken), a);
 ok('Lucky Dogs level 2 pays 50% more for the same win', c.over == 'won' && Math.abs(c.gain - Math.round((120 + 100 + 20*c.dogs + 10*c.left + Math.min(30, c.broken))*1.5)) <= 1, c);
 const r = await E(`(()=>{ const D = WLLiz._dbg, S = D.S(); const card = D.upCard ? D.upCard() : null; const keys = Object.keys(D.UPS || {}); return {keys}; })()`);
 ok('the upgrade list has Lucky Dogs and Bigger Blasts', r.keys.includes('luck') && r.keys.includes('blast'), r);
 const bl = await E(`(()=>{ const D = WLLiz._dbg, S = D.S(), i = D.LEVELS.findIndex(L => L.id == '2.3'); const reach = lv => { S.sv.up.blast = lv; D.start(i); D.run(.3); S.shots = 1; const bars = S.things.filter(t => t.mat == 'tnt').sort((a, b) => a.body.position.x - b.body.position.x); const p = bars[0].body.position.clone(); let far = 0; S.things.forEach(t => { if (t.kind == 'piece' || t.kind == 'dog') { const d = t.body.position.distanceTo(p); const v0 = t.body.velocity.length(); t.__v0 = v0; } }); bars[0].broke = true; D.run(1/60); S.things.forEach(t => { if (t.body.velocity.length() > (t.__v0 || 0) + .5) far = Math.max(far, t.body.position.distanceTo(p)); }); return +far.toFixed(2); }; const r0 = reach(0), r3 = reach(3); S.sv.up.blast = 0; return {r0, r3}; })()`);
 ok('Bigger Blasts level 3 pushes things further away from a barrel', bl.r3 > bl.r0, bl);
 const e2 = errs.filter(e => !/Failed to load/.test(e)); ok('no page errors', !e2.length, e2.slice(0, 4)); await b.close(); })();

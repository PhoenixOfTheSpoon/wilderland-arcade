// 25p: THE WILDS: tiers (glow, steady the flame, the trade grows at 3 / 6 / 9 / 12 / 13) and the Greywater Yard (a street that moves)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 await p.evaluate(app + '.openWilds()'); await p.waitForTimeout(2500); const D = s => p.evaluate('(()=>{ const W = window.WLWilds, d = W._dbg(), q = d.play, TI = W.tiers; ' + s + ' })()');
 const K = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms || 60); await p.keyboard.up(k); await p.waitForTimeout(80); };
 await K('Enter'); await p.waitForTimeout(300); await D('d.S.opt = {auto:0}; return 1');
 let r = await D('return {names:W.TIERS, need:[1, 2, 3, 8, 13].map(TI.need), up:TI.UP, tier:d.S.tier, glow:d.S.glow}');
 ok('13 tiers in Jonah\'s order, starting with none', r.names.join() == 'Bronze,Brass,Alloy,Azure,Sapphire,Ruby,Emerald,Diamond,Lowpre,Middlepre,Maxpre.01,Anomaly,Electric' && r.tier == 0 && r.glow == 0, r.names.length);
 ok('each tier needs 2.2 times the glow of the one before: 60, 132, 290 ... and the last is very far away', r.need[0] == 60 && r.need[1] == 132 && r.need[2] == 290 && r.need[3] > 14000 && r.need[4] > 700000, r.need);
 ok('the trade grows at tiers 3, 6, 9, 12 and 13', r.up.join() == '3,6,9,12,13', r.up);
 r = await D('const R = [1, 5, 13].map(TI.rules); return R'); ok('the flame gets harder every tier: more catches, a faster spark, a smaller mark', r[0].rounds == 4 && r[2].rounds == 16 && r[2].speed > r[1].speed && r[1].speed > r[0].speed && r[2].width < r[1].width && r[1].width < r[0].width, r);
 // glow from a kill; a full lamp; rest then E again starts the trial
 r = await D('q.go("road", {k:"spawn"}); const e = q.foes[0]; q.hitFoe(e, 99); const g1 = d.S.glow; d.S.glow = 59; q.gain(6, 0, 0, 0); return {g1, glow:d.S.glow, full:TI.full(d.S)}'); ok('a Husk leaves 6 glow, and the lamp stops at full (60)', r.g1 == 6 && r.glow == 60 && r.full, r);
 r = await D('const f = q.A.fires[0]; q.rest(f); const a = !!TI.state(); q.rest(f); const pn = W._dbg().panel; return {a, b:!!TI.state(), panel:pn && pn.k}'); ok('the first E at a fire rests; the second starts "steady the flame"', !r.a && r.b && r.panel == 'trial', r);
 await p.waitForTimeout(300); await p.screenshot({path:'dev-tests/art/wilds-flame.png'});
 r = await D('const t = TI.state(); t.m = t.zc; t.ph = Math.asin(t.zc*2 - 1); t.R.speed = 0; d.press("use"); const n1 = TI.state().n; const t2 = TI.state(); t2.ph = Math.asin(Math.max(-1, Math.min(1, (t2.zc > .5 ? t2.zc - .3 : t2.zc + .3)*2 - 1))); return {n1}'); await p.waitForTimeout(120); await K('KeyE'); await p.waitForTimeout(100);
 r = await D('return {n1:' + r.n1 + ', tier:d.S.tier, glow:d.S.glow, open:!!TI.state(), panel:!!d.panel}'); ok('a catch counts; one miss ends it: still no tier, a quarter of the glow gone (60 → 45), nothing else', r.n1 == 1 && r.tier == 0 && r.glow == 45 && !r.open && !r.panel, r);
 r = await D('d.S.glow = 60; const f = q.A.fires[0]; q.rest(f); const t = TI.state(); t.R.speed = 0; for (let i = 0; i < 4; i++) { const s = TI.state(); if (!s) break; s.ph = Math.asin(s.zc*2 - 1); s.m = s.zc; d.press("use"); } return {tier:d.S.tier, glow:d.S.glow, open:!!TI.state(), saved:d.SV.slots[0].tier, dmg:TI.dmg(d.S)}');
 ok('four catches in a row: Bronze, glow back to 0, saved, +5% damage', r.tier == 1 && r.glow == 0 && !r.open && r.saved == 1 && Math.abs(r.dmg - 1.05) < 1e-9, r);
 r = await D('const S2 = {cls:"warrior", tier:2, st:{grit:0}}, a2 = TI.atk(S2); S2.tier = 3; const a3 = TI.atk(S2); const T2 = {cls:"tank", tier:6, st:{grit:0}}; const M = {cls:"mage", tier:13}; return {a2, a3, tankHearts:W.sh.maxHp(T2), mage:TI.atk(M).pierce, archer:TI.atk({cls:"archer", tier:9}).range}');
 ok('at Alloy (tier 3) a Warrior hits for 1 more and reaches 4 further; a Ruby Tank has 2 more hearts; an Electric Mage pierces 6; a Lowpre Archer reaches 280', r.a3.dmg == r.a2.dmg + 1 && r.a3.reach == r.a2.reach + 4 && r.tankHearts == 10 && r.mage == 6 && r.archer == 280, r);
 await K('KeyC'); await p.waitForTimeout(150); await p.screenshot({path:'dev-tests/art/wilds-you-tier.png'}); await K('KeyC');
 r = await D('d.S.cls = "none"; d.S.tier = 0; d.S.st.grit = 14; d.S.pts = 3; d.S.hp = 5; return W.sh.maxHp(d.S)'); await K('KeyC'); await p.waitForTimeout(120); await K('KeyE'); const g1 = await D('return {grit:d.S.st.grit, pts:d.S.pts, max:W.sh.maxHp(d.S)}'); await K('KeyE'); const g2 = await D('return {grit:d.S.st.grit, pts:d.S.pts, max:W.sh.maxHp(d.S)}'); await K('KeyC');
 ok('25q: at 19 hearts one Grit point makes 20; after that the button is MAX and takes no point', r == 19 && g1.grit == 15 && g1.max == 20 && g1.pts == 2 && g2.grit == 15 && g2.pts == 2, {r, g1, g2});
 // Greywater Yard
 await D('q.go("mill", {k:"gate", id:"east"}); return 1'); await p.waitForTimeout(200); await K('KeyD'); await p.waitForTimeout(300); r = await D('return {area:q.id, view:q.A.view, run:q.A.run, carts:q.carts.length}'); ok('the Mill\'s east sign leads to the Greywater Yard: a street with carts', r.area == 'yard' && r.view == 'flat' && r.run > 0 && r.carts > 15, r);
 r = await D('return q.runX'); await p.waitForTimeout(500); const still = await D('return q.runX'); ok('the yard does not move until you step in', r == 0 && still == 0);
 await D('q.P.x = 320; q.P.inv = 99; return 1'); await p.waitForTimeout(1200); r = await D('return {runX:q.runX, px:q.P.x}'); ok('step in and the screen rolls east by itself, carrying you along', r.runX > 30 && r.px >= r.runX + 14, r);
 await p.screenshot({path:'dev-tests/art/wilds-yard.png'});
 r = await D('const c = q.carts.find(c => c.low), t2 = q.carts.find(c => !c.low); q.P.inv = 0; d.S.hp = 5; c.x = q.P.x; c.lane = q.P.lane; c.sp = 0; q.P.hop = .3; return 1'); await p.waitForTimeout(120); const hopHp = await D('return d.S.hp'); await p.waitForTimeout(500); const hitHp = await D('return d.S.hp');
 ok('a low cart under you while you hop does nothing; on the ground it costs a heart', hopHp == 5 && hitHp == 4, {hopHp, hitHp});
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();

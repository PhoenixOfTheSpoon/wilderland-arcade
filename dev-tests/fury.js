// Boss Fury vs fast healing + Threat tiers 9-15+
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); const skip = async () => { for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 const fight = k => D(`d.foes().length = 0; d.spawnBoss('${k}'); const B = d.bossNow(); B.max = B.hp = 1e7; d.p.x = B.x; d.p.y = B.y + 200; d.p.max = 20; d.p.hp = 20;`);
 const heal = (perS, secs) => D(`let acc = 0; for (let i = 0; i < ${secs}*20; i++) { if (d.p.hp >= d.p.max - 1) d.p.hp = Math.ceil(d.p.max/4); acc += ${perS}*.05; if (acc >= 1) { acc -= 1; d.p.hp = Math.min(d.p.max, d.p.hp + 1); } d.update(.05); } return wm.adm.furyState()`);
 await p.evaluate(()=>{ window.Arcade.immortal = true; });
 let bk = null; for (const k of ['grumble', 'icefang', 'crystal', 'rufus', 'loki']) { await fight(k); await skip(); await D('for (let i = 0; i < 3; i++) d.update(.05);'); const a2 = await D('return (wm.adm.furyState() || {}).ah'); if (a2 && a2 != 'dim' && a2 != 'frostburn') { bk = k; break; } } let s = await heal(.5, 12); ok('normal healing (≈25% of hearts per 10 s) never builds Fury', s.fury < 1, s);
 s = await heal(3, 12); ok('very fast healing builds Fury and raises boss damage', s.fury > 60 && s.mul > 1.8, s);
 await p.waitForTimeout(200); await p.screenshot({path:__dirname + '/fury.png'});
 s = await heal(0, 15); ok('Fury calms down when healing slows', s.fury < 15, s);
 // no one-shots
 await p.evaluate(()=>{ window.Arcade.immortal = false; });
 const cap = await D(`d.p.max = 10; d.p.hp = 10; d.p.inv = 0; d.p.shieldT = 0; d.p.over = 0; wm.adm.furySet(100); d.update(.01); d.p3.hurtMe(99); const lost = 10 - d.p.hp; wm.adm.furySet(-1); return lost`);
 ok('no single hit takes more than 40% of max hearts, even at 100% Fury', cap <= 4 && cap >= 1, cap);
 // standing still with max healing vs a boss at full Fury
 const still = await D(`wm.adm.furySet(100); const B = d.bossNow(); d.p.max = 20; d.p.hp = 20; const d0 = d.W.deaths | 0; let acc = 0; for (let i = 0; i < 1200 && (d.W.deaths | 0) == d0; i++) { acc += 2*.05; if (acc >= 1) { acc -= 1; d.p.hp = Math.min(d.p.max, d.p.hp + 1); } d.p.x = B.hx; d.p.y = B.hy + 160; d.p.vx = d.p.vy = 0; d.update(.05); } wm.adm.furySet(-1); return [(d.W.deaths | 0) - d0, d.p.hp]`);
 ok('standing still and out-healing no longer works: a boss at full Fury knocks you out', still[0] >= 1, still);
 await D('for (let i = 0; i < 300 && (d.p3.deadQ()[0] > 0 || d.p3.deadQ()[1]); i++) d.update(.05);'); await skip(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); await D('d.p.hp = d.p.max = 20;'); console.log('after KO', await D('return [...d.p3.deadQ(), !!d.bossNow()]'));
 // a maxed healing build: 60 hearts, +2.5 hearts/s AND a full refill every 6 s, standing still, Fury builds by itself
 await p.evaluate(()=>{ window.Arcade.immortal = false; });
 const tank = await D(`wm.adm.furySet(-1); const B = d.bossNow(); d.p.max = 60; d.p.hp = 60; const d0 = d.W.deaths | 0; let acc = 0, t = 0, cut = 0; for (let i = 0; i < 2400 && (d.W.deaths | 0) == d0; i++) { t += .05; acc += 2.5*.05; if (acc >= 1) { acc -= 1; d.p.hp = Math.min(d.p.max, d.p.hp + 1); } if (i % 120 == 0) d.p.hp = d.p.max; d.p.x = B.hx; d.p.y = B.hy + 160; d.p.vx = d.p.vy = 0; d.update(.05); } return [(d.W.deaths | 0) - d0, Math.round(t), Math.round(wm.adm.furyState().fury)]`);
 ok('a maxed healing build (fast regen + full refills) still gets knocked out standing still', tank[0] >= 1, tank);
 await D('for (let i = 0; i < 300 && (d.p3.deadQ()[0] > 0 || d.p3.deadQ()[1]); i++) d.update(.05);'); await skip();
 const eat = await D(`wm.adm.furySet(100); d.p.max = 40; d.p.hp = 10; d.p.inv = 9; d.update(.05); const h0 = d.p.hp; for (let i = 0; i < 20; i++) { d.p.hp += 1; d.update(.05); } const got = d.p.hp - h0; d.p.hp = 10; d.update(.05); d.p.hp = 40; d.update(.05); const big = d.p.hp; wm.adm.furySet(-1); d.p.inv = 0; return [got, big]`);
 ok('at full Fury healing is cut by 90% (20 hearts healed → about 2), big refills too', eat[0] <= 3 && eat[1] <= 14, eat);
 await p.evaluate(()=>{ window.Arcade.immortal = true; });
 // anti-heal: every boss has one
 const ah = await D(`return wm.adm.furyState().ah`); ok('each boss brings an anti-heal move', ['frostburn', 'dim', 'hunt', 'cleanse', 'overheal'].includes(ah), ah);
 // Threat tiers
 const tiers = await D(`const out = []; for (const n of [7, 8, 9, 10, 11, 12, 13, 14, 15, 19]) { wm.adm.threat(n); out.push(d.p3.THR[d.p3.thr()].n + ':' + d.p3.TM.bhp[n].toFixed(2)); } return out`);
 ok('Threat tiers past Wilderland: Abyssal … Infinite, then Infinite II, III…', /Abyssal/.test(tiers[1]) && /Infinite:/.test(tiers[7]) && /Infinite II:/.test(tiers[8]) && /Infinite VI:/.test(tiers[9]), tiers);
 const mono = await D('const T = d.p3.TM; let okm = true; for (let i = 1; i < 30; i++) if (T.bhp[i] < T.bhp[i - 1] || T.spd[i] > 1.6) okm = false; return okm'); ok('multipliers keep growing smoothly (speed capped)', mono);
 await D('wm.adm.threat(11);'); await fight('icefang'); const gf = await D(`const B = d.bossNow(); const r = []; for (let i = 0; i < 14; i++) { B.stunT = 0; const h0 = B.hp; d.hurtBoss(10, {mine:1, x:B.x, y:B.y, chg:1}); r.push(Math.round(h0 - B.hp)); } return r`);
 ok('Godfrost: the boss resists the move you keep using', gf[gf.length - 1] < gf[0], gf);
 await D('wm.adm.threat(12);'); await fight('crystal'); await skip(); await D('for (let i = 0; i < 5; i++) d.update(.05);'); console.log(await D('return [!!d.bossNow(), d.p3.thr(), JSON.stringify(wm.adm.furyState())]')); const tot = await D('return !!wm.adm.furyState().totem'); ok('Eternal: an add totem appears', tot);
 const rev = await D(`const B = d.bossNow(); d.p3.spawnFoe('goon', B.x + 150, B.y); const f = d.foes()[d.foes().length - 1]; d.p3.hurtFoeT(f, 1e9, {}); for (let i = 0; i < 80; i++) d.update(.05); return d.foes().some(q => q.rev)`); ok('…and adds revive once while it stands', rev);
 await D('wm.adm.threat(15);'); await fight('rufus'); await D('d.update(.05)'); const mods = await D('return wm.adm.furyState().mods'); ok('Infinite II: 2 random modifiers shown before the fight', mods.length == 2, mods);
 const vamp = await D(`wm.adm.threat(15); d.foes().length = 0; d.spawnBoss('rufus'); const B = d.bossNow(); B.max = 1e6; B.ph = 3; B.phases = 4; B.hp = 4.9e5; d.update(.05); const S = wm.adm.furyState(); S && S.mods; return 1`);
 await skip(); const vp = await D(`const B = d.bossNow(); B.ph = 3; B.phases = 4; B.hp = 4.99e5; const st = wm.adm.furyState(); if (!st.mods.includes('vampire')) st.mods.push('vampire'); window.Arcade.immortal = false; d.p.max = 1e6; d.p.hp = 1e6; for (let i = 0; i < 60; i++) { d.p.inv = 0; d.p.shieldT = 0; d.p.over = 0; d.p3.hurtMe(1); } window.Arcade.immortal = true; return [Math.round(B.hp), B.max*.5]`);
 ok('Vampire never heals a boss past the top of its current phase', vp[0] <= vp[1] && vp[0] > 4.99e5, vp);
 const vp2 = await D(`const B = d.bossNow(); B.ph = 3; B.phases = 4; B.hp = 4.8e5; B.stunT = 0; window.Arcade.immortal = false; for (let i = 0; i < 60; i++) { d.p.inv = 0; d.p.shieldT = 0; d.p.over = 0; d.p3.hurtMe(1); } window.Arcade.immortal = true; return Math.round(B.hp - 4.8e5)`);
 ok('Vampire heals only a little: at most 3 × 0.1% per 10 s', vp2 <= 3000, vp2);
 const hcap = await D(`const X = d.p3.X, a0 = X.armM; X.armM = () => 10; wm.adm.threat(14); d.foes().length = 0; d.spawnBoss('icefang'); const B = d.bossNow(); const r = [Math.round(B.max), 10*650]; X.armM = a0; d.foes().length = 0; d.spawnBoss('icefang'); return r.concat([Math.round(d.bossNow().max)])`);
 ok('boss health is capped at ~650 of your normal hits (no hour-long fights)', hcap[0] <= hcap[1] + 1 && hcap[2] <= 651, hcap);
 await D('wm.adm.threat(-1);');
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

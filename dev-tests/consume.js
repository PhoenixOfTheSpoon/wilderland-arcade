// 38n: The Consume Game (consume.js): the card on the Developed Games floor, opens, sucks treasure into the tank, empties it into loot, the laser
// alarm and the robot only PAUSE, upgrades, Auto-Vac away earnings (capped at 8 h), save + reopen, keys stay inside, Escape closes, event lock closes it.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}, hasTouch:true}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E(`({card:/THE CONSUME GAME/.test(document.body.innerText)})`); ok('a The Consume Game card is on the arcade floor', r.card, r);
 await (await p.$('text=THE CONSUME GAME')).click({force:true}); await W(4000);   /* 38v: open it by tapping its card, like a player (a merge had dropped its xOpen line) */
 r = await E(`({open:!!window.WLConsume && WLConsume.isOpen(), nogl:!!document.querySelector('[data-cg-nogl]'), dlg:!!document.querySelector('div[aria-label="The Consume Game"]'), S:!!(window.WLConsume && WLConsume._dbg.S())})`);
 ok('the game opens over the arcade', r.open && r.dlg, r);
 if (r.nogl || !r.S) { console.log('SKIPPED the play tests: no WebGL in this browser'); ok('without WebGL a clear card shows', r.nogl); await b.close(); return; }
 r = await E(`({help:(document.querySelector('[data-cg-card]')||{dataset:{}}).dataset.cgCard})`); ok('the first time, the help card shows', r.help == 'help', r);
 await E(`document.querySelector('[data-cg=ok]').click()`); await W(300); await p.screenshot({path:'/home/claude/scratch/cg1.png'});
 // suck: put a pile right under the nozzle, away from the robot and the laser's timing
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); S.calm = 99; S.alarm = 0; S.shoo = 0; D.aim(-5, -9); for (let i = 0; i < 6; i++) D.spawn(-5 + (i%3)*.3, -9 + (i>>1)*.2); const t0 = S.sv.tank; D.run(3, true); return {t0, t1:S.sv.tank, got:S.got||0}; })()`);
 ok('holding sucks treasure up the hose into the tank', r.t1 > r.t0 && r.got >= 3, r);
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(), t = S.sv.tank, l = S.sv.loot; D.empty(); return {t, l, l2:S.sv.loot, t2:S.sv.tank}; })()`); ok('emptying the tank turns it into loot', r.t2 == 0 && r.l2 == r.l + r.t && r.t > 0, r);
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); S.calm = 99; const t0 = S.sv.tank; D.run(2, false); return {t0, t1:S.sv.tank}; })()`); ok('not holding: nothing is sucked', r.t1 == r.t0, r);
 // the laser: the nozzle in the beam's path raises the alarm, which pauses (nothing is taken)
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); S.calm = 0; S.alarm = 0; S.shoo = 0; S.time = 0; D.aim(-5, S.laser.position.z); const loot = S.sv.loot, tank = S.sv.tank; D.run(.1, true); const a = S.alarm; for (let i = 0; i < 4; i++) D.spawn(-5, S.nz.z); const g0 = S.got||0; D.run(1, true); return {a, still:S.alarm > 0, got:(S.got||0) - g0, loot, loot2:S.sv.loot, tank, tank2:S.sv.tank}; })()`);
 ok('the laser alarm PAUSES the hose and takes nothing', r.a > 2 && r.still && r.got == 0 && r.loot2 >= r.loot && r.tank2 >= r.tank, r);
 // the robot: a nozzle next to it gets shooed (a pause)
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); S.alarm = 0; S.shoo = 0; S.calm = 99; S.time = 0; D.run(1/30, false); const rp = S.robot.position; D.aim(rp.x, rp.z); S.time = 0; S.calm = 0; D.run(1/30, false); return {shoo:S.shoo, alarm:S.alarm}; })()`);
 ok('the guard robot shoos a nozzle that comes close (a pause only)', r.shoo > 1 && r.alarm == 0, r);
 // upgrades
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); S.sv.loot = 1e6; const c0 = D.cap(), r0 = D.reach(), a0 = D.alarmT(); D.buy('tank'); D.buy('suck'); D.buy('muff'); D.buy('auto'); return {c0, c1:D.cap(), r0, r1:D.reach(), a0, a1:D.alarmT(), auto:D.autoRate(), lvl:S.sv.up, loot:S.sv.loot, vis:S.autoVac.visible}; })()`);
 ok('upgrades cost loot and work: bigger tank, longer reach, shorter alarm, Auto-Vac shows', r.c1 > r.c0 && r.r1 > r.r0 && r.a1 < r.a0 && r.auto > 0 && r.loot < 1e6 && r.vis, r);
 await E(`WLConsume._dbg.S() && document.querySelector('[data-cg=upgrades]').click()`); await W(300); await p.screenshot({path:'/home/claude/scratch/cg2.png'}); r = await E(`document.querySelectorAll('[data-cg-up]').length`); ok('the Upgrades card lists six upgrades', r == 6, r); await E(`document.querySelector('[data-cg=back]').click()`);
 r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); const l = S.sv.loot; S.calm = 99; D.run(4, false); return {l, l2:S.sv.loot}; })()`); ok('the Auto-Vac earns loot by itself', r.l2 > r.l, r);
 // keys stay inside the game
 const m0 = await E(`!!${app}.state.music`); await p.keyboard.press('m'); await p.keyboard.press('t'); await W(150); r = await E(`({music:!!${app}.state.music == ${m0}, open:WLConsume.isOpen()})`); ok('M and T do not reach the arcade', r.music && r.open, r);
 await p.keyboard.press('u'); await W(150); r = await E(`(document.querySelector('[data-cg-card]')||{dataset:{}}).dataset.cgCard`); ok('U opens Upgrades', r == 'up', r);
 await p.keyboard.press('Escape'); await W(150); r = await E(`({card:!!document.querySelector('[data-cg-card]'), open:WLConsume.isOpen()})`); ok('Escape closes the card first', !r.card && r.open, r);
 const loot = await E(`WLConsume._dbg.S().sv.loot`);
 await p.keyboard.press('Escape'); await W(400); r = await E(`({open:WLConsume.isOpen(), g:(${app}.P.gdata||{}).consume})`); ok('Escape closes the game and the save is in gdata.consume', !r.open && r.g && r.g.loot == loot && r.g.up.auto == 1, {open:r.open, loot:r.g && r.g.loot});
 // away earnings: pretend the last save was 20 hours ago: only 8 hours count
 await E(`(()=>{ const a = ${app}, gd = {...a.P.gdata}; gd.consume = {...gd.consume, t:Date.now() - 20*3600e3}; a.setP({gdata:gd}); })()`);
 await E(app + '.openConsume()'); await W(2500); r = await E(`(()=>{ const D = WLConsume._dbg, S = D.S(); return {loot:S.sv.loot, card:(document.querySelector('[data-cg-card]')||{dataset:{}}).dataset.cgCard, exp:Math.floor(D.autoRate()*D.AWAY_MAX)}; })()`);
 ok('reopening after 20 hours: the away card pays the Auto-Vac for 8 hours only', r.card == 'away' && Math.abs(r.loot - loot - r.exp) <= 1, {r, loot});
 // the event lock closes it
 r = await E(`(()=>{ const A = window.Arcade, a = ${app}; const g0 = A.blocks.game; A.blocks.game = id => id == 'consume'; const adm = a.state.admin; a.setState({admin:false}); return new Promise(res => setTimeout(() => { a.onBlocks(); setTimeout(() => { const o = WLConsume.isOpen(); A.blocks.game = g0; a.setState({admin:adm}); res({open:o}); }, 800); }, 100)); })()`);
 ok('an event lock on the game closes it', !r.open, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3)); await b.close(); })();

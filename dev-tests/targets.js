// 16w: auto-target order panel (O) + Loadout (U) / Class (X) inside the Kingdom
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const s0 = await D('return wm.adm.targets("state")'); ok('default order: pylons, boss, elites, others · strongest first', s0.o.join() == 'pylon,boss,elite,foe' && s0.tie == 'strong', s0);
 // a weak elite near + a strong normal far + (later) a boss
 const setup = `const P = wm.dbg().p3; d.foes().length = 0; d.p.x = 48*48; d.p.y = 100*48; P.spawnFoe('pup', d.p.x + 100, d.p.y); P.spawnFoe('golem', d.p.x + 300, d.p.y); const F = d.foes(); F[0].el = 'fast'; F[0].hp = F[0].max = 2; F[1].el = ''; F[1].hp = F[1].max = 50;`;
 const who = () => D(setup + `const tg = wm.adm.targets('pick'); return tg ? tg.k : null`);
 ok('elites come before other monsters', (await who()) == 'pup');
 await p.keyboard.press('o'); await p.waitForTimeout(400); ok('O opens the panel', await D('return !!wm.dbg().p3.panel()')); await p.screenshot({path:__dirname + '/art/targets-panel.png'});
 await p.keyboard.press('4'); await p.waitForTimeout(100); const s1 = await D('return wm.adm.targets("state")'); ok('key 4 moves "Other monsters" up', s1.o.join() == 'pylon,boss,foe,elite', s1);
 const w2 = await D(setup + `const tg = wm.adm.targets('pick'); return [tg && tg.k, d.foes().map(f => [f.k, f.el, f.dead, Math.round(Math.hypot(f.x - d.p.x, f.y - d.p.y))])]`); ok('…and auto-target follows the new order', w2[0] == 'golem', w2);
 await p.keyboard.press('5'); const s2 = await D('return wm.adm.targets("state")'); ok('key 5 changes the tie-break', s2.tie == 'near', s2);
 await p.keyboard.press('o'); await p.waitForTimeout(200); ok('O closes it', !(await D('return !!wm.dbg().p3.panel()')));
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); const s3 = await D('return wm.adm.targets("state")'); ok('your order is saved', s3.o.join() == 'pylon,boss,foe,elite' && s3.tie == 'near', s3);
 await p.keyboard.press('o'); await p.waitForTimeout(200); await p.keyboard.press('0'); await p.keyboard.press('o'); ok('0 resets', (await D('return wm.adm.targets("state")')).o.join() == 'pylon,boss,elite,foe');
 // 16z: "always the closest monster" (user ask)
 await p.keyboard.press('o'); await p.waitForTimeout(200); await p.keyboard.press('6'); const sm = await D('return wm.adm.targets("state")'); ok('key 6 switches to "closest monster"', sm.mode == 'near', sm); await p.screenshot({path:__dirname + '/art/targets-panel.png'}); await p.keyboard.press('o');
 const w3 = await D(setup + `F[0].el = ''; F[1].el = 'fast'; const tg = wm.adm.targets('pick'); return tg ? tg.k : null`); ok('…and it aims at the nearest one even when an elite is further away', w3 == 'pup', w3);
 await D('wm.adm.targets("mode")'); const w4 = await D(setup + `F[0].el = ''; F[1].el = 'fast'; const tg = wm.adm.targets('pick'); return tg ? tg.k : null`); ok('switching back uses your order again (elite first)', w4 == 'golem', w4);
 // Loadout + Class inside the Kingdom
 const dom = () => p.evaluate(() => [...document.querySelectorAll('div')].some(e => e._tab));
 const tab = () => p.evaluate(() => { const e = [...document.querySelectorAll('div')].find(e => e._tab); return e ? e._tab : null; });
 await p.keyboard.press('u'); await p.waitForTimeout(500); ok('U opens Loadout inside the Kingdom', (await tab()) == 'loadout', await tab()); await p.screenshot({path:__dirname + '/art/kingdom-loadout.png'});
 const t0 = await D('return d.p3 ? 0 : 0').catch(() => 0); void t0; await p.keyboard.press('u'); await p.waitForTimeout(300); ok('U closes it and the Kingdom carries on', !(await dom()) && await D('return !!d.p'));
 await p.keyboard.press('x'); await p.waitForTimeout(500); ok('X opens Class & skills', (await tab()) == 'class', await tab()); await p.keyboard.press('x');
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

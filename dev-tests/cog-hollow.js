// 30b: Cog Hollow stage 1 (cog-hollow.js): the card, opening it, the How to play card, gathering, belts, machines, selling, the goals, saving, away pay.
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:820}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), D = 'WLCog._dbg';
 await W(5000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())');
 let r = await E('(()=>{ const c = [...document.querySelectorAll("*")].find(x => x.children.length < 6 && /COG HOLLOW/.test(x.textContent || "") && x.offsetParent); return !!c; })()'); ok('the Developed Games row has a Cog Hollow card', r);
 await E(app + '.openCog()'); await W(2500);
 r = await E('({ov:!!document.querySelector("[aria-label=\'Cog Hollow\']"), help:/How to play Cog Hollow/.test(document.body.innerText), tools:[...document.querySelectorAll("[data-tool]")].map(x => x.dataset.tool).join()})');
 ok('it opens full screen with the How to play card first, and the tools', r.ov && r.help && r.tools == 'belt,gath,smelt,press,wire,asm,del,look', r);
 await E('document.querySelector("[data-ok]").click()'); await W(200);
 r = await E(D + '.G()'); ok('a new factory: 60 coins, the Truck Dock, goal 1', r.coins == 60 && Object.values(r.b).some(b => b.t == 'dock') && r.goal == 0, {coins:r.coins, goal:r.goal});
 // build a line by hand (through the game's own placing): gatherer on iron (2,4), belt right to the dock at (20,6)
 r = await E(`(()=>{ const d = ${D}, ok = []; ok.push(d.place('gath', 2, 4, 0)); for (let x = 3; x <= 19; x++) ok.push(d.place('belt', x, 4, x < 19 ? 0 : 1)); ok.push(d.place('belt', 19, 5, 1)); ok.push(d.place('belt', 19, 6, 0)); return {ok:ok.every(Boolean), coins:d.G().coins}; })()`);
 ok('a gatherer (10) and 19 belts (1 each) from 60 coins leave 31', r.ok && r.coins == 31, r);
 r = await E(`(()=>{ const d = ${D}, c0 = d.G().coins; const a = [d.place('smelt', 0, 0, 0), d.place('gath', 6, 6, 0), d.place('belt', 2, 3, 0)]; d.set({coins:c0 + 40}); a.push(d.place('smelt', 0, 0, 0)); return a; })()`); ok('it refuses: a Smelter with too few coins, a gatherer off a patch, a belt on a patch; with 40 coins the Smelter goes down', r.join() == 'false,false,false,true', r);
 await E(D + '.remove(0, 0)');
 // run the factory
 r = await E(`(()=>{ const d = ${D}; for (let i = 0; i < 60*60; i++) d.step(1/60); return {sold:d.G().sold, coins:d.G().coins}; })()`);
 ok('in a minute the line gathers iron ore and the dock sells it (about 23 once the belt is full)', (r.sold.iron_ore || 0) >= 20, r);
 await W(400); r = await E(D + '.G().goal'); ok('goals 1, 2 and 3 are done (gatherer on iron, first sale, 10 ore)', r >= 3, r);
 // a smelter in the line, then a gear press
 r = await E(`(()=>{ const d = ${D}, k = d.key; delete d.G().b[k(8, 4)]; d.set({coins:d.G().coins + 500}); d.place('smelt', 8, 4, 0); delete d.G().b[k(12, 4)]; d.place('press', 12, 4, 0); for (let i = 0; i < 60*90; i++) d.step(1/60); return d.G().sold; })()`);
 ok('ore → Smelter → plates → Gear Press → gears reach the dock', (r.gear || 0) >= 5, r);
 await W(400); r = await E(D + '.G().goal'); ok('goals 4 and 5 are done (5 plates, 3 gears)', r >= 5, r);
 // copper → plate → wire → assembler with gears
 r = await E(`(()=>{ const d = ${D}, k = d.key; d.set({coins:d.G().coins + 2000});
   d.place('gath', 7, 11, 3); for (let y = 10; y >= 8; y--) d.place('belt', 7, y, 3); d.place('smelt', 7, 7, 0); d.place('belt', 8, 7, 0); d.place('wire', 9, 7, 0); for (let x = 10; x <= 15; x++) d.place('belt', x, 7, 0);
   delete d.G().b[k(16, 4)]; d.place('asm', 16, 4, 0); d.place('belt', 16, 7, 3); d.place('belt', 16, 6, 3); d.place('belt', 16, 5, 3);
   for (let i = 0; i < 60*240; i++) d.step(1/60); return d.G().sold; })()`);
 ok('copper → Smelter → Wire Mill, and the Assembler makes clockworks from gears and wire', (r.clock || 0) >= 2, r);
 await W(500); r = await E(D + '.G().goal'); ok('goals 6 and 7 done (10 wire, a clockwork)', r >= 7, r);
 // keys and the ? card
 await p.keyboard.press('3'); await W(100); r = await E('document.querySelector("[data-tool=smelt]").style.borderColor'); ok('key 3 picks the Smelter', /213, 243, 103|d5f367/i.test(r), r);
 await p.keyboard.press('?'); await W(200); r = await E('/How to play Cog Hollow/.test(document.body.innerText)'); ok('? shows How to play again', r); await p.keyboard.press('Escape'); await W(200);
 // save, close, away pay
 r = await E(`(()=>{ ${D}.set({rate:10}); WLCog.close(); return !!document.querySelector("[role=dialog][aria-label='Cog Hollow']"); })()`); ok('Close shuts it', r === false);
 r = await E(app + '.P.gdata.cog'); ok('the factory is saved in the account (gdata.cog)', r && r.b && Object.keys(r.b).length > 30 && r.goal >= 7, r && {n:Object.keys(r.b).length, goal:r.goal});
 r = await E(`(()=>{ const P = ${app}.P; const gd = {...P.gdata}; gd.cog = {...gd.cog, t:Date.now() - 5*3600*1000, rate:10, coins:0}; ${app}.setP({gdata:gd}); return 1; })()`);
 await E(app + '.openCog()'); await W(1500); r = await E(D + '.G()'); ok('while away 5 hours: pays half the rate for at most 2 hours (10/s x 7200 s x 0.5 = 36,000)', r.lastAway && r.lastAway.pay == 36000 && Math.round(r.lastAway.secs) == 7200, r.lastAway);
 r = await E('({open:!!document.querySelector("[role=dialog][aria-label=\'Cog Hollow\']"), plays:WLCog._dbg.G().plays})'); ok('it opens again (play 2 counted)', r.open && r.plays == 2, r);
 r = await E(`(()=>{ const d = ${D}, k = d.key; d.set({coins:9999}); d.place('belt', 5, 1, 0); d.G().b[k(5, 1)].items = [{k:'iron_ore', p:0}]; d.place('press', 6, 1, 0); d.place('belt', 7, 1, 0); for (let i = 0; i < 120; i++) d.step(1/60); return {pr:d.G().b[k(6, 1)].inb, after:d.G().b[k(7, 1)].items.map(x => x.k)}; })()`);
 ok('something a machine cannot use goes straight through it (iron ore through a Gear Press), so a line never jams for good', r.after.includes('iron_ore'), r);
 const e1 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', !e1.length, e1.slice(0, 3)); await b.close(); })();

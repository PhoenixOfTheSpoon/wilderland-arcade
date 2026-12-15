// 34m: a project takes what its stage needs from the dock store by itself (Jonah's screenshot: "Brick: 0 of 150, dock store has 42").
const L = require('./lib.js');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1300,height:850}}}); const ok = (n, c, v) => { if (!c) process.exitCode = 1; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s); const W = ms => p.waitForTimeout(ms); await W(3000); await E('document.querySelectorAll(".wlq-ov").forEach(e=>e.remove())'); await E(app + '.openCog()'); await W(2500); await p.keyboard.press('?'); await W(200);
 await E(`(()=>{ const G = WLCogX.K.G; G.coins = 1e6; G.goal = 8; G.plots = ['home', 'east', 'marsh', 'quarry']; G.lv.open.cold = 1; WLCogX.lv.travel('cold'); G.store.brick = 42; })()`); await W(2200);
 let r = await E(`(()=>{ const G = WLCogX.K.G, S = WLCogX.proj.st('cold'); return {got:S.got.brick, store:G.store.brick}; })()`); ok('42 bricks in the dock store reach the project by themselves within 2 seconds', r.got == 42 && r.store == 0, r);
 await E('WLCogX.openProject()'); await W(200); await E('WLCogX.K.G.store.brick = 30'); await W(2000); r = await E(`({t:/Brick: 72 of 150/.test(document.body.innerText), store:WLCogX.K.G.store.brick})`); ok('with the card open, 30 more arrive and the card shows 72 of 150', r.t && r.store == 0, r);
 await E('WLCogX.K.G.store.gear = 9'); await W(1800); r = await E('({gear:WLCogX.K.G.store.gear})'); ok('things this stage does not need stay in the dock store', r.gear == 9, r);
 await E('WLCogX.cardClose(); WLCogX.lv.travel("home"); WLCogX.K.G.store.brick = 5'); await W(1800); r = await E('({brick:WLCogX.K.G.store.brick})'); ok('at Home nothing is taken (no project there)', r.brick == 5, r);
 const e2 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors', e2.length == 0, e2); await b.close(); })();

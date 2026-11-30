// 16u: Old Pip's first steps — new players get the tutorial, each step waits for the action, safe while it runs, skip + replay, old saves never see it
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); const st = () => D('return wm.adm.tutorial("state")'), step = () => D('return wm.adm.tutorial("step")'), run = n => D('for (let i = 0; i < ' + n + '; i++) d.update(.05)');
 const s0 = await st(); ok('a brand-new player starts the tutorial at "move"', s0.active && s0.step == 'move', s0);
 await p.waitForTimeout(600); await p.screenshot({path:__dirname + '/art/tutorial-1.png'});
 await D('const K = wm.dbg().p3.keysObj(); K.ArrowRight = true; for (let i = 0; i < 30; i++) d.update(.05); K.ArrowRight = false;'); await run(12); ok('walking finishes "move"', (await step()) == 'throw', await step());
 await D('wm.dbg().p3.throwAt(d.p.x + 200, d.p.y, 0)'); await run(2); await run(12); ok('throwing finishes "throw"', (await step()) == 'aim', await step());
 const hitAll = async chg => { for (let k = 0; k < 6; k++) { await D(`const T = wm.adm.tutorial("state").targets.find(q => !q.hit); if (T) { d.p.x = T.x; d.p.y = T.y + 110; d.p.ammo = 10; wm.dbg().p3.throwAt(T.x, T.y - 14, ${chg}); }`); await run(14); } };
 await hitAll(0); ok('hitting the 3 practice snowmen finishes "aim"', (await step()) == 'charge', await st());
 await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/tutorial-2.png'});
 await hitAll(0); ok('a quick throw does NOT knock over the big snowman', (await step()) == 'charge');
 await hitAll(1); ok('a charged throw does', (await step()) == 'roll', await step());
 await p.keyboard.down('ArrowRight'); await p.keyboard.press('Shift'); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(200); await run(12); ok('rolling finishes "roll"', (await step()) == 'fight', await step());
 const hp0 = await D('return d.p.hp'); await D('d.hurtMe && d.hurtMe(3)'); ok('nothing can hurt you during the tutorial', (await D('return d.p.hp')) == hp0);
 const pup = await st(); ok('one practice pup appears', pup.pup && (await D('return d.foes().length')) >= 1, pup.pup);
 await D('d.foes().forEach(f => { f.hp = 0; f.dead = 1; })'); await run(12); ok('beating it finishes "fight"', (await step()) == 'talk', await step());
 await D('d.W.met = 1'); await run(12); ok('meeting Old Pip finishes "talk"', (await step()) == 'map', await step());
 await p.keyboard.press('m'); await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/tutorial-3.png'}); await p.keyboard.press('m'); await p.waitForTimeout(200); await run(12); ok('opening the map ends the tutorial', (await step()) == 'done', await step());
 ok('…and it is saved as done', await D('return d.W.tut.done == 1'));
 // replay + skip button
 await D('wm.adm.tutorial("restart")'); await p.waitForTimeout(500); const r = await D('return wm.adm.tutorial("state")'); ok('replay starts again at "move"', r.active && r.step == 'move');
 await D('wm.adm.tutorial("skip")'); ok('Skip ends it', (await step()) == 'done' && await D('return d.W.tut.skip == 1'));
 await b.close();
 // an old save that already met Old Pip never sees it
 const o2 = await L.start({ctx:{viewport:{width:1366, height:768}}}); await o2.world(); await o2.D('d.W.met = 1; delete d.W.tut; wm.dbg().p3.save()'); await o2.p.reload(); await o2.p.waitForTimeout(5500); await o2.world();
 const old = await o2.D('return wm.adm.tutorial("state")'); ok('a save that already met Old Pip never sees the tutorial', !old.active && old.step == 'done', old);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await o2.b.close(); })();

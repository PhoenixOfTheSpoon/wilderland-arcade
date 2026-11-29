// Burning Winter part 7A: 20 new side quests + new step kinds (fish, hunt, fires, escort, pay)
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; });
 const skip = async () => { for (let i=0;i<40;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } };
 await skip();
 const ids = ['warmwin', 'fish1', 'fish2', 'fish3', 'sled1', 'sled2', 'sled3', 'hunt1', 'hunt2', 'hunt3', 'hunt4', 'ash1', 'ash2', 'ash3', 'ghost', 'pip1', 'pip2', 'pip3', 'cocoa', 'ducks'];
 const have = await D(`const Q = wm.dbg().sq.SQ; return ${JSON.stringify(ids)}.filter(k => Q[k]).length`); ok('20 new side quests are in the journal list', have == 20, have);
 const start = async id => { await D(`wm.dbg().sq.sqStart('${id}')`); await skip(); };
 const tp = (tx, ty) => D(`const q = wm.dbg().sq.SQ ? null : null; d.p.x = (${tx} + .5)*48; d.p.y = (${ty} + .5)*48; d.foes().length = 0;`);
 const st = id => D(`return [d.W.sq['${id}'], !!(d.W.sqD || {})['${id}']]`);
 // fishing
 await start('fish1'); await tp(101, 152); await D('d.update(.05)');
 const fishN = await D(`let caught = 0; for (let k = 0; k < 400 && !(d.W.sqD || {}).fish1 && !d.dlg(); k++) { const T = d.things().find(t => /🎣/.test(t.n)); if (!T) { d.update(.05); continue; } if (/PULL/.test(T.n) || /Fish \\(/.test(T.n)) T.f(); d.update(.05); } return !!(d.W.sqD || {}).fish1`);
 await skip(); const fs1 = await st('fish1'); ok('ice fishing: press E when it bites, catch 3', fs1[1], fs1);
 await p.screenshot({path:__dirname + '/sq-fish.png'});
 // hunt
 await D("d.W.sqD = d.W.sqD || {}; d.W.sqD.hunt1 = 1;"); await start('hunt2'); await tp(214, 120); await D('for (let i = 0; i < 4; i++) d.update(.05);');
 const nh = await D('return d.foes().filter(f => f.sqh == "hunt2").length'); ok('hunt: the wolf pack appears', nh >= 3, nh);
 await D('d.foes().filter(f => f.sqh).forEach(f => d.p3.hurtFoeT(f, 1e9, {})); for (let i = 0; i < 10; i++) d.update(.05);'); await skip(); ok('hunt: beat them → quest done', (await st('hunt2'))[1]);
 // escort
 await start('hunt3'); await tp(216, 120); await D('d.update(.05); const T = d.things().find(t => /Let’s go/.test(t.n)); T && T.f();');
 const esc = await D(`const to = {x:196.5*48, y:96.5*48}; for (let i = 0; i < 900 && !(d.W.sqD || {}).hunt3; i++) { const dx = to.x - d.p.x, dy = to.y - d.p.y, dd = Math.hypot(dx, dy); if (dd > 40) { d.p.x += dx/dd*6; d.p.y += dy/dd*6; } d.update(.05); if (d.dlg()) d.nextLine(); } return !!(d.W.sqD || {}).hunt3`);
 await skip(); ok('escort: Rowan follows you home', esc, await st('hunt3'));
 // fires
 await start('ash1'); await tp(190, 158); await D('for (let i = 0; i < 4; i++) d.update(.05);');
 const nf = await D('return d.p3.FX().fires().length'); ok('fires: the bathhouse is smoldering', nf >= 4, nf);
 await D('d.p3.FX().fires().forEach(f => { f.out = 1; }); for (let i = 0; i < 6; i++) d.update(.05);'); await skip(); ok('fires: put them out → done', (await st('ash1'))[1]);
 // pay
 await D("d.W.sqD.ash2 = 1;"); await start('ash3'); await tp(190, 157); await D('d.update(.05)');
 const pay = await D(`const P = window.Arcade._dbg.snow().PERM; P.bank = 1e6; const T = d.things().find(t => /Rebuild/.test(t.n)); if (T) T.f(); return [!!T, P.bank]`); await skip();
 ok('pay: rebuilding the bathhouse costs 20K snowflakes, title Bathhouse Builder', pay[0] && pay[1] == 980000 && (await D('return !!d.W.titles["Bathhouse Builder"]')), pay);
 // chains wait for the part before
 const lock = await D(`const Q = wm.dbg().sq.SQ; return [Q.fish3.avail(), Q.sled2.avail(), Q.pip2.avail()]`); ok('chain parts stay locked until the part before is done', lock.every(v => !v), lock);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

// ART OVERHAUL: the same 6 scenes every time (before/after screenshots for HANDOFF). Usage: node dev-tests/art-shots.js before|after
const L = require('./lib.js'); const tag = process.argv[2] || 'after';
(async()=>{ const {b,p,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; });
 const skip = async () => { for (let i=0;i<40;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 const shot = async (n, js) => { await D(js); for (let i = 0; i < 3; i++) await D('d.update(.05)'); await p.waitForTimeout(400); await p.screenshot({path:__dirname + '/art/' + tag + '-' + n + '.png'}); };
 await D('d.W.mau = 1; d.W.met = 1; d.W.bau = 1;');
 await shot('camp', 'd.p.x = 50*48; d.p.y = 87*48; d.foes().length = 0;');
 await shot('village', 'd.p.x = 175*48; d.p.y = 175*48; d.foes().length = 0;');
 await shot('ravenwatch', 'd.p.x = 205*48; d.p.y = 108*48; d.foes().length = 0;');
 await shot('keep', 'const K = wm.adm.keeps("state").KS[0]; d.p.x = K.x; d.p.y = K.y + 260; d.foes().length = 0;');
 await shot('boss', `d.foes().length = 0; d.spawnBoss('grumble'); const B = d.bossNow(); d.p.x = B.x; d.p.y = B.y + 200;`); await skip();
 await D('d.p.x = 50*48; d.p.y = 87*48; d.foes().length = 0; const B = d.bossNow(); if (B) B.hp = 0;'); await skip();
 await shot('cutscene', `wm.dbg().sq.sqStart('pip1');`);
 await b.close(); console.log('shots: ' + tag); })();

// Snow Cloak glides over water in the Kingdom; rock masses; action bar
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const lake = await D(`const M = window.Arcade._snowMap().M; for (let ty = 100; ty < 270; ty++) for (let tx = 10; tx < 270; tx++) { const i = ty*280 + tx; if (M[i] == 14 && M[i - 3] == 0 && M[i - 2] == 0 && M[i - 1] == 14 && M[i + 1] == 14 && M[i + 2] == 14 && M[i + 3] == 14 && M[i - 4] == 0) return [tx, ty]; } return null`);
 const walk = cloak => D(`d.W.saga.cloak = ${cloak}; const [tx, ty] = ${JSON.stringify(lake)}; d.p.x = (tx - 2.5)*48; d.p.y = (ty + .5)*48; d.p.vx = 0; const x0 = d.p.x; const K = wm.dbg().p3.keysObj(); K.ArrowRight = true; for (let i = 0; i < 14; i++) d.update(.05); K.ArrowRight = false; return Math.round(d.p.x - x0)`);
 ok('without the Snow Cloak you stop at the water', (await walk(0)) < 100);
 const w1 = await walk(1); ok('with the Snow Cloak you glide out over the water', w1 > 120, w1);
 await p.waitForTimeout(200); await p.screenshot({path:__dirname + '/cloak-glide.png'});
 const back = await D(`const K = wm.dbg().p3.keysObj(); K.ArrowRight = true; for (let i = 0; i < 160; i++) d.update(.05); K.ArrowRight = false; const v = d.p3 ? 0 : 0; const tx = Math.floor(d.p.x/48), ty = Math.floor(d.p.y/48); return window.Arcade._snowMap().M[ty*280 + tx]`); ok('a long glide ends safely back on land', back != 14, back);
 await D('d.p.x = 215*48; d.p.y = 40*48;'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/rocks-north.png'});
 await D('d.W.barMore = 0;'); await p.waitForTimeout(400); const b1 = await D('return wm.adm.btns()'); ok('action bar shows Throw, ability, Use, Roll, More', ['throw', 'ab', 'use', 'roll', 'more'].every(k => b1.includes(k)), b1);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

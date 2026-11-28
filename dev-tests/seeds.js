// Snowbloom Seeds: delivered in the Lit story (with a delivery note for players already past the start); P clears ash + replants
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); const skip = async () => { for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); } }; await skip();
 ok('no seeds before the Lit story', !(await D('return !!(d.W.fx && d.W.fx.seed)')));
 await D('d.W.saga.flags.godDown = 1; d.W.saga.flags.oswaldHome = 1; Object.assign(d.W.lit, {on:1, ch:3, st:1, heat:2}); d.p.x = 50*48; d.p.y = 92*48;');
 for (let i = 0; i < 3; i++) await D('for (let j = 0; j < 20; j++) d.update(.05);');
 const dl = await D('const L2 = d.dlg(); return [!!(d.W.fx && d.W.fx.seed), L2 ? JSON.stringify(L2.lines) : ""]'); ok('a player past the start gets a delivery', dl[0] && /delivery/.test(dl[1]), dl);
 await skip();
 const burn = await D(`const F = d.p3.FX(); const M = window.Arcade._snowMap().M; let tiles = []; for (let ty = 55; ty < 80 && tiles.length < 10; ty++) for (let tx = 5; tx < 35 && tiles.length < 10; tx++) if (M[ty*280 + tx] == 2 && Math.abs(tx - tiles.concat([[tx, ty]])[0][0]) < 4) tiles.push([tx, ty]); d.p.x = (tiles[0][0] + .5)*48; d.p.y = (tiles[0][1] + .5)*48; for (const [tx, ty] of tiles) F.ignite(tx, ty, {life:.1, hp:99}); for (let i = 0; i < 40; i++) d.update(.05); return F.adm.ash()`);
 ok('fire leaves burned ground', burn > 0, burn);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/seeds-ash.png'});
 await p.keyboard.press('p'); await p.waitForTimeout(300); const left = await D('return d.p3.FX().adm.ash()'); ok('pressing P clears the ash nearby and replants', left < burn, [burn, left]);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

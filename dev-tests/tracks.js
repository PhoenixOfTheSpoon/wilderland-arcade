// Burning Winter graphics leftover: the player's footprints in the snow (snow-tracks.js)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; });
 await D('wm.adm.tutorial("skip"); d.W.met = 1; d.p.x = 45.5*48; d.p.y = 114.5*48; d.foes().length = 0; for (let i = 0; i < 4; i++) wm.frame(.05)');
 const T = () => p.evaluate(() => window.Arcade.snowTracks.n());
 await p.evaluate(() => window.Arcade.snowTracks.clear()); const n0 = await T();
 await D('for (let i = 0; i < 40; i++) { d.p.x += 9; d.foes().length = 0; wm.frame(.05); }'); const n1 = await T();
 ok('walking across open snow leaves footprints behind you', n0 == 0 && n1 >= 8, [n0, n1]);
 await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); await p.waitForTimeout(150); await p.screenshot({path:__dirname + '/art/tracks.png'});
 await D('d.p.x += 900; wm.frame(.05); wm.frame(.05)'); const n2 = await T(); ok('a teleport does not draw a line of prints across the map', n2 <= n1 + 1, [n1, n2]);
 const cap = await p.evaluate(() => { const K = window.Arcade.snowTracks; K.clear(); for (let i = 0; i < 400; i++) K.step(100 + i*23, 100, 1 + i*.01, true); return [K.n(), K.MAX]; }); ok('never more than 70 prints at once', cap[0] <= cap[1] && cap[1] == 70, cap);
 const fade = await p.evaluate(() => { const K = window.Arcade.snowTracks, c = document.createElement('canvas'), g = c.getContext('2d'); K.clear(); for (let i = 0; i < 6; i++) K.step(i*23, 0, 1 + i*.01, true); const a = K.n(); K.draw(g, 30); return [a, K.n()]; }); ok('prints fade away after 14 seconds', fade[0] >= 4 && fade[1] == 0, fade);
 const lowfx = await p.evaluate(() => { const K = window.Arcade.snowTracks; K.clear(); for (let i = 0; i < 20; i++) K.step(i*23, 0, 50 + i*.01, false); return K.n(); }); ok('off snow (or with Low FX on) no prints are made', lowfx == 0, lowfx);
 ok('nothing is saved', await D('return JSON.stringify(d.W).indexOf("snowTracks") < 0 && !d.W.tracks'));
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.filter(e => !e.includes('Failed to load')).slice(0, 3)); await b.close(); })();

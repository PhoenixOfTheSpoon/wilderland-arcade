// Supply Post: shop, Scout Drone, Warmth Flask, Flare, Grapple Hook, Camp Beacon
const L = require('./lib.js');
(async()=>{ const {b,p,errs,D,world} = await L.start({ctx:{viewport:{width:1366,height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(()=>{ window.Arcade.immortal = true; }); for (let i=0;i<30;i++){ if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); }
 const st = () => D('return wm.adm.shop("state")');
 await D('wm.adm.shop("tp"); for (let i = 0; i < 10; i++) d.update(.05);'); const s0 = await st();
 ok('the Supply Post stands on open ground in Camp Cocoa', s0.spot.x/48 > 38 && s0.spot.x/48 < 62 && s0.spot.y/48 > 76 && s0.spot.y/48 < 96, s0.spot);
 await D('d.p.y = d.p3.SH().spot.y + 20; d.p.x = d.p3.SH().spot.x;'); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/shop-post.png'});
 // buying
 const buy = await D(`const PM = window.Arcade._dbg.snow().PERM; PM.frost = 5000; PM.bank = 1e6; wm.adm.shop('open'); const P = d.p3.panel(); const rows = P().rows; rows[0].fn(); const f0 = PM.frost; d.p3.panel()().rows.find(r => /Warmth Flask/.test(r.n)).fn(); const f1 = PM.frost; return [wm.adm.shop('state').drone, f0 - f1, wm.adm.shop('state').inv.flask]`);
 ok('buy the Scout Drone and a Warmth Flask with Frost Crystals', buy[0] == 1 && buy[1] == 15 && buy[2] == 1, buy);
 await D(`for (const k of ['flare', 'grap', 'beacon']) d.p3.panel()().rows.find(r => r.n.startsWith(k == 'flare' ? 'Flare' : k == 'grap' ? 'Grapple' : 'Camp Beacon')).fn();`); await p.keyboard.press('Escape'); ok('the panel closes', !(await D('return !!d.p3.panel()')));
 // the drone
 const dro = await D(`const SH = d.p3.SH(); const x0 = d.p.x, y0 = d.p.y, fog0 = (d.W.fog || '').length; const e0 = wm.dbg().p3 ? 0 : 0; SH.key('1'); const K = wm.dbg().p3.keysObj(); K.ArrowUp = true; for (let i = 0; i < 60; i++) d.update(.05); K.ArrowUp = false; const s = wm.adm.shop('state'); return {flying:s.flying, bat:s.bat, moved:Math.round(Math.hypot(d.p.x - x0, d.p.y - y0)), camY:Math.round(d.cam ? d.cam.y : -1)}`);
 ok('the drone flies while you stay put, using battery', dro.flying && dro.moved < 5 && dro.bat < 20, dro);
 await p.waitForTimeout(250); await p.screenshot({path:__dirname + '/shop-drone.png'});
 const back = await D(`d.p3.SH().key('1'); for (let i = 0; i < 80; i++) d.update(.05); return wm.adm.shop('state')`); ok('press 1 again: it flies home and docks', !back.flying, back.bat);
 const rv = await D(`const SH = d.p3.SH(); d.p.x = 200*48; d.p.y = 200*48; const before = d.p3.SH ? 0 : 0; const {fog} = {fog:null}; for (let i = 0; i < 200; i++) d.update(.05); SH.key('1'); const K = wm.dbg().p3.keysObj(); K.ArrowLeft = true; for (let i = 0; i < 100; i++) d.update(.05); K.ArrowLeft = false; return wm.adm.shop('state').flying`);
 // flask
 const fl = await D(`d.p3.stSet(0); d.p3.SH().key('2'); return [Math.round(d.p3.stGet()), wm.adm.shop('state').inv.flask]`); ok('Warmth Flask fills stamina', fl[0] >= 100 && fl[1] == 0, fl);
 // flare
 const fr = await D(`d.p3.SH().key('3'); return wm.adm.shop('state').flare`); ok('Flare points to something to find', fr && fr.n, fr);
 await p.waitForTimeout(250); await p.screenshot({path:__dirname + '/shop-flare.png'});
 // grapple over a wall
 const wall = await D(`const M = window.Arcade._snowMap().M; for (let ty = 20; ty < 260; ty++) for (let tx = 20; tx < 260; tx++) { const i = ty*280 + tx; if ([7, 3].includes(M[i]) && [0, 1, 8].includes(M[i - 1]) && [0, 1, 8].includes(M[i - 2]) && [0, 1, 8].includes(M[i - 3]) && [0, 1, 8].includes(M[i + 1]) && [0, 1, 8].includes(M[i + 2])) return [tx, ty]; } return null`);
 const gp = await D(`d.W.saga.cloak = 0; const [tx, ty] = ${JSON.stringify(wall)}; d.p.x = (tx - 1.5)*48; d.p.y = (ty + .5)*48; d.p.face = 0; d.p3.SH().key('4'); for (let i = 0; i < 12; i++) d.update(.05); return Math.floor(d.p.x/48) - tx`);
 ok('Grapple Hook pulls you across a wall', gp >= 1, [wall, gp]);
 // beacon
 const bc = await D(`d.p.x = 150*48; d.p.y = 150*48; d.foes().length = 0; d.p3.SH().key('5'); d.update(.05); return [Math.round(d.p.x/48), Math.round(d.p.y/48)]`); ok('Camp Beacon warps you home', Math.abs(bc[0] - 50) < 3 && Math.abs(bc[1] - 88) < 3, bc);
 const bags = await D(`d.p3.SH().key('i'); const r = d.p3.panel()().rows.map(r => r.n); return r`); ok('I opens your bag of items', bags.length == 5, bags);
 // 17s (user: 'scout drone auto teleports to random places'): out in the Frontier the drone used to be clamped to the Heartland's bounds
 const frD = await D(`const SH = d.p3.SH(); d.p3.closePanel && d.p3.closePanel(); if (wm.adm.shop('state').flying) SH.key('1'); for (let i = 0; i < 600 && wm.adm.shop('state').flying; i++) d.update(.05); const docked = !wm.adm.shop('state').flying; wm.adm.frontier('tp', 0); wm.adm.shop('give'); for (let i = 0; i < 5; i++) { d.foes().length = 0; d.update(.05); } const st0 = wm.adm.shop('state'); SH.key('1'); const K = wm.dbg().p3.keysObj(); K.ArrowUp = true; for (let i = 0; i < 20; i++) { d.foes().length = 0; d.update(.05); } K.ArrowUp = false; const c = SH.camAt(); return {docked, fly:wm.adm.shop('state').flying, bat0:st0.bat, far:c ? Math.round(Math.hypot(c.x - d.p.x, c.y - d.p.y)) : -1, py:Math.round(d.p.y/48)}`);
 ok('in the Frontier the drone stays with you and flies normally (no jump to the Heartland)', frD.fly && frD.far >= 0 && frD.far < 900 && frD.py < -50, frD);
 console.log(errs.filter(e => !e.includes('Failed to load')).slice(0, 5)); await b.close(); })();

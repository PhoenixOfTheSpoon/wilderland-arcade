// FRONTIER 3a: the parchment map — blank / sketch / mapped, zoom levels, pins, compass, % explored + % mapped, old saves
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const P0 = await D('const P = wm.adm.maps("pct"); return {all:P.all, regs:Object.keys(P.reg).length, realms:Object.keys(P.realm).length}'); ok('49 regions in 9 groups, nothing explored or mapped yet', P0.regs == 49 && P0.realms == 9 && P0.all.explored == 0 && P0.all.mapped == 0, P0);
 // from the Heartland: W switches the home map to the world sheet
 await p.keyboard.press('m'); await p.waitForTimeout(300); await p.keyboard.press('w'); await p.waitForTimeout(700); await p.screenshot({path:__dirname + '/art/maps-world-blank.png'});
 await p.keyboard.press('w'); await p.keyboard.press('m'); await p.waitForTimeout(200);
 // walk in a realm → sketch; % goes up
 const at = await D('return wm.adm.frontier("tp", 4)'); await D('for (let i = 0; i < 10; i++) { d.p.y += 48*6; wm.dbg().p3.X ? 0 : 0; d.update(.05); } d.foes().length = 0; return 1').catch(() => 0);
 const P1 = await D('const P = wm.adm.maps("pct"); return {ex:P.all.explored, here:P.reg[' + JSON.stringify(at.reg) + ']}'); ok('walking explores: the region shows as a sketch, not mapped', P1.ex > 0 && P1.here.pct > 0 && !P1.here.mapped, P1);
 await p.keyboard.press('m'); await p.waitForTimeout(500); await p.keyboard.press('3'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/art/maps-sketch-region.png'});
 ok('keys 1/2/3 change the zoom', (await D('return wm.adm.maps("zoom")')) == 2);
 // pins: click the sheet, then tap the pin to track it
 const box = await p.evaluate(() => { const c = [...document.querySelectorAll('canvas')].map(c => c.getBoundingClientRect()).filter(r => r.width > 300)[0]; return {x:c.x, y:c.y, w:c.width, h:c.height}; });
 await p.mouse.click(box.x + box.w/2 + 90, box.y + box.h/2 - 60); await p.waitForTimeout(200); const n1 = await D('return wm.adm.maps("pins").length'); ok('clicking the sheet drops a pin', n1 == 1, n1);
 // 17q: tapping a pin selects it and shows Track / Rename / Remove / Done buttons (the old hidden three-tap cycle is gone)
 const cw = await p.evaluate(() => [...document.querySelectorAll('canvas')].filter(c => c.getBoundingClientRect().width > 300)[0].width), sc = box.w/cw, tapB = async id => { const u = await D('return wm.adm.maps("ui")'), q = u.btns.find(x => x.id == id); if (!q) return false; await p.mouse.click(box.x + (q.x + q.w/2)*sc, box.y + (q.y + q.h/2)*sc); await p.waitForTimeout(200); return true; };
 await p.mouse.click(box.x + box.w/2 + 90, box.y + box.h/2 - 60); await p.waitForTimeout(300); const u1 = await D('return wm.adm.maps("ui")'); ok('tapping a pin selects it and shows its buttons', u1.sel == 0 && ['pt', 'pn', 'pd', 'pc'].every(id => u1.btns.some(x => x.id == id)), u1.btns.map(x => x.id));
 await p.screenshot({path:__dirname + '/art/maps-pin-buttons.png'}); await tapB('pt'); ok('Track makes it the compass target', (await D('return d.W.fr.track')) == 0);
 await p.mouse.click(box.x + box.w/2 - 120, box.y + box.h/2 + 80); await p.waitForTimeout(200); ok('a tap elsewhere only puts the buttons away (no stray pin)', (await D('return [wm.adm.maps("pins").length, wm.adm.maps("ui").sel]')).join() == '1,-1');
 await p.mouse.click(box.x + box.w/2 - 120, box.y + box.h/2 + 80); await p.waitForTimeout(200); await p.mouse.click(box.x + box.w/2 - 120, box.y + box.h/2 + 80); await p.waitForTimeout(250); await tapB('pd'); const rm = await D('return [wm.adm.maps("pins").length, d.W.fr.track]'); ok('Remove pin deletes just that pin; the tracked one stays', rm.join() == '1,0', rm);
 // a bought map (Part 3b sets this flag): the whole region is drawn in colour
 await D('wm.adm.maps("give", ' + JSON.stringify(at.reg) + ')'); await p.keyboard.press('2'); await p.waitForTimeout(700); await p.screenshot({path:__dirname + '/art/maps-mapped-realm.png'});
 const P2 = await D('const P = wm.adm.maps("pct"); return {m:P.all.mapped, here:P.reg[' + JSON.stringify(at.reg) + '].mapped}'); ok('owning a region map counts as mapped', P2.here === true && P2.m > 0, P2);
 await p.keyboard.press('1'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/art/maps-world.png'}); await p.keyboard.press('m'); await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/maps-compass.png', clip:{x:1000, y:40, width:366, height:220}});
 // save + reload: maps, pins, tracking and explored land all come back
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world();
 const P3 = await D('const P = wm.adm.maps("pct"); return {ex:P.all.explored, m:P.reg[' + JSON.stringify(at.reg) + '].mapped, pins:wm.adm.maps("pins").length, tr:d.W.fr.track}'); ok('a reload keeps explored land, bought maps, pins and tracking', P3.ex >= P1.ex && P3.m === true && P3.pins == 1 && P3.tr == 0, P3);
 // 17g: the trail follows roads to the tracked pin
 const tr = await D(`const q = wm.adm.frontier('tp', 4); d.W.fr.pins.length = 0; wm.adm.maps('pin', 140, -300, 0); let n = 0; while (!wm.adm.maps('roadsReady') && n++ < 400) wm.adm.maps('trail', 5); const t0 = performance.now(), P = wm.adm.maps('trail', 3000), ms = performance.now() - t0;
   const FR = window.Arcade.snowFront.FR, NB = FR.NBX; let road = 0; for (const i of P) { const bx = i % NB, by = (i - bx)/NB, x = FR.X0 + bx*4, y = FR.X0 + by*4; if (FR.inHeart(x + 2, y + 2) || FR.roadAt(x + 1, y + 1) || FR.roadAt(x + 3, y + 2) || FR.roadAt(x + 2, y + 3)) road++; }
   const L = P[P.length - 1], lx = FR.X0 + (L % NB)*4 + 2, ly = FR.X0 + Math.floor(L/NB)*4 + 2; return {n:P.length, road:road/P.length, end:Math.round(Math.hypot(lx - 140, ly + 300)), ms:Math.round(ms)}`);
 ok('the trail reaches the tracked pin across the world (south realm → far north)', tr.n > 100 && tr.end <= 6, tr); ok('…and it keeps to roads (and the Heartland) most of the way', tr.road > .8, tr.road); ok('working it out is quick (< 400 ms, once per target)', tr.ms < 400, tr.ms);
 await D('d.foes().length = 0; for (let i = 0; i < 3; i++) d.update(.05)'); await p.waitForTimeout(500); await p.screenshot({path:__dirname + '/art/maps-trail.png'}); await D('wm.adm.maps("world")'); await p.waitForTimeout(200); await p.keyboard.press('1'); await p.waitForTimeout(600); await p.screenshot({path:__dirname + '/art/maps-trail-sheet.png'}); await p.keyboard.press('m'); await D('d.W.fr.pins.length = 0; d.W.fr.track = -1');
 const t0 = await D('const t = performance.now(); wm.adm.maps("pct"); return performance.now() - t'); ok('working out every % is quick (< 250 ms)', t0 < 250, Math.round(t0));
 const sz = await D('wm.adm.maps("giveAll"); wm.adm.frontier("fill"); return wm.adm.frontier("stats").saveLen'); ok('save stays small with every map bought and 100% explored (< 3,500 chars)', sz < 3500, sz);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

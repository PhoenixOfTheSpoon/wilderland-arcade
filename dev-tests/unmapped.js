// THE UNMAPPED part 1: the Cartographer's Quill + the Prologue "The Missing Page", played start to finish
const L = require('./lib.js');
(async()=>{ const {b, p, errs, D, world} = await L.start({ctx:{viewport:{width:1366, height:768}}}); const ok = (n, c, v) => console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v) : ''));
 await world(); await p.evaluate(() => { window.Arcade.immortal = true; }); await D('wm.adm.tutorial("skip"); d.W.met = 1');
 const skip = async () => { for (let i = 0; i < 30; i++) { if (!(await D('return !!d.dlg()'))) break; await D('d.nextLine()'); await p.waitForTimeout(45); } };
 const H = `const T = () => { d.foes().forEach(f => { if (!f.um) f.dead = 1; }); d.update(.02); return wm.dbg().p3.thingsNow(); }, use = re => { const t = T().filter(q => re.test(q.n)).sort((a, c) => Math.hypot(a.x - d.p.x, a.y - d.p.y) - Math.hypot(c.x - d.p.x, c.y - d.p.y))[0]; if (!t) return null; d.p.x = t.x; d.p.y = t.y + 30; t.f(); return t.n; };`;
 // locked until Lit's finale
 const l0 = await D(`${H} const pipT = T().find(q => /Pip|Talk/.test(q.n) && Math.hypot(q.x - 46.5*48, q.y - 84.5*48) < 60); return [wm.adm.um('state').unlocked, pipT.n, wm.adm.quill('state').has]`); ok('before Lit’s finale the story is locked and you have no Quill', l0[0] === false && l0[1] == 'Talk' && !l0[2], l0);
 await D('d.W.lit = {...(d.W.lit || {}), end:1}'); const l1 = await D(`${H} return T().find(q => Math.hypot(q.x - 46.5*48, q.y - 84.5*48) < 60).n`); ok('after it, Old Pip has news', /❕ Old Pip/.test(l1), l1);
 await D(`${H} use(/^❕ Old Pip$/)`); await p.waitForTimeout(500); const c0 = await D('return wm.adm.cut()'); ok('story talks are cutscenes: letterbox bars, the camera on Old Pip, a Skip button', c0 && c0.a > .5 && c0.cam && !!c0.skip, c0); await p.screenshot({path:__dirname + '/art/um-cut.png'});
 await D('wm.adm.cutSkip()'); ok('Skip ends the scene and still moves the story on', (await D('return [!!d.dlg(), wm.adm.um("state").s]')).join() == 'false,1'); const s1 = await D('return wm.adm.um("state")'); ok('step 1: find the vanished village; a site is chosen on plain snow', s1.s == 1 && s1.at && s1.at.length == 2, s1);
 ok('near the hole in the world the Blank’s theme plays', (await D(`wm.adm.um('tp', 0, 6); d.update(.05); return wm.adm.um('mood')`)) == 'um_blank');
 // the 3 remnants
 for (let i = 0; i < 3; i++) { await D(`${H} use(/Examine/)`); await skip(); } ok('3 remnants examined → tell Quilla', (await D('return wm.adm.um("state").s')) == 2);
 await D(`${H} use(/south sheet/)`); await skip(); const q0 = await D('return [wm.adm.um("state").s, wm.adm.quill("state")]'); ok('Quilla gives the Quill with full ink', q0[0] == 3 && q0[1].has == 1 && q0[1].ink == 100, q0);
 // the ring is erased ground: you can't walk in; a drawn bridge crosses it
 const walk = async (dx, dy, n) => D(`for (let i = 0; i < ${n}; i++) { d.foes().forEach(f => { if (!f.um) f.dead = 1; }); wm.dbg().p3.keysObj()[${dx > 0 ? '"d"' : dx < 0 ? '"a"' : dy > 0 ? '"s"' : '"w"'}] = true; d.update(.05); } const K = wm.dbg().p3.keysObj(); K.w = K.a = K.s = K.d = false; return [Math.round(d.p.x), Math.round(d.p.y)]`);
 await D(`wm.adm.um('tp', 0, 6)`); const a = await D('return wm.adm.um("state").at'); const y0 = (a[1] + 6.5)*48; const w1 = await walk(0, -1, 60); ok('the erased ring stops you (no bridge)', w1[1] > (a[1] + 4.5)*48, [y0, w1[1], (a[1] + 4.5)*48]);
 const pl = await D(`const a = wm.adm.um('state').at, x = (a[0] + .5)*48; return wm.adm.quill('plan', x, (a[1] + 5.4)*48, x, (a[1] + 2.4)*48)`); ok('a stroke across the blank is planned as a 2-tile BRIDGE for 12 ink', pl.kind == 'bridge' && pl.n == 2 && pl.cost == 12, pl);
 // draw it for real with the mouse: key 9, drag
 await D(`const a = wm.adm.um('state').at; d.p.x = (a[0] + .5)*48; d.p.y = (a[1] + 5.5)*48; d.update(.02)`); await p.keyboard.press('9'); await p.waitForTimeout(150); ok('key 9 takes the Quill out', (await D('return wm.adm.quill("state").on')) === true);
 const scr = await D(`const a = wm.adm.um('state').at, cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), c = wm.dbg().p3.cam ? wm.dbg().p3.cam() : null; return {r:[r.left, r.top, r.width, r.height], cw:cv.width, ch:cv.height, px:d.p.x, py:d.p.y}`);
 const drew = await D(`const a = wm.adm.um('state').at, x = (a[0] + .5)*48; return wm.adm.quill('draw', x, (a[1] + 5.4)*48, x, (a[1] + 2.4)*48)`); const q1 = await D('return wm.adm.quill("state")'); ok('drawing it spends 12 ink and makes a bridge', drew && Math.round(q1.ink) == 88 && q1.strokes[0].kind == 'bridge', q1);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/um-bridge.png'}); await p.keyboard.press('9');
 const w2 = await walk(0, -1, 70); ok('now you can walk across into the middle', w2[1] < (a[1] + 2.9)*48, w2);
 // a wall on open ground
 const wl = await D(`const a = wm.adm.um('state').at; const pl = wm.adm.quill('plan', (a[0] - 1.5)*48, (a[1] + .5)*48, (a[0] + 1.6)*48, (a[1] + .5)*48); return pl`); ok('a stroke on firm ground is a WALL', wl.kind == 'wall' && wl.n >= 2, wl);
 // the fight, the page
 await D(`${H} use(/Reach for the page/)`); const f1 = await D('return [wm.adm.um("state").s, d.foes().filter(f => f.um && !f.dead).length]'); ok('reaching for the page wakes 3 shapes', f1[0] == 4 && f1[1] == 3, f1);
 await D(`d.foes().forEach(f => { if (f.um) { f.hp = 0; f.dead = 1; } }); for (let i = 0; i < 4; i++) d.update(.05)`); ok('beating them → take the page', (await D('return wm.adm.um("state").s')) == 5);
 await D(`${H} use(/Take the Missing Page/)`); await skip(); ok('the page → bring it to Old Pip', (await D('return wm.adm.um("state").s')) == 6);
 // drawings fade; the last drop of ink always comes back
 const fade = await D(`wm.adm.quill('age', 25); d.update(.05); wm.adm.quill('ink', 0); for (let i = 0; i < 200; i++) { d.foes().forEach(f => f.dead = 1); d.update(.05); } const s = wm.adm.quill('state'); return [s.strokes.length, Math.round(s.ink)]`); ok('drawings fade after 20 s; an empty Quill trickles back to 12 ink (one short bridge)', fade[0] == 0 && fade[1] == 12, fade);
 const f0 = await D('return window.Arcade._dbg.snow().PERM.frost'); await D(`${H} d.p.x = 46.5*48; d.p.y = 85.5*48; use(/^❕ Old Pip$/)`); await skip();
 const end = await D('return {s:wm.adm.um("state").s, title:!!d.W.titles["Guild Cartographer"], frost:window.Arcade._dbg.snow().PERM.frost}'); ok('Old Pip ends the Prologue: title + Frost Crystals', end.s == 7 && end.title && end.frost > f0, end);
 // ink refills at a Guild camp
 const rf = await D(`wm.adm.quill('ink', 20); d.p.x = 43.5*48; d.p.y = 91.5*48; for (let i = 0; i < 60; i++) { d.foes().forEach(f => f.dead = 1); d.update(.05); } return Math.round(wm.adm.quill('state').ink)`); ok('ink refills near Guild Master Quilla', rf >= 45, rf);
 await D('wm.dbg().p3.save()'); await p.reload(); await p.waitForTimeout(5500); await world(); const sv = await D('return [wm.adm.um("state").s, wm.adm.quill("state").has, wm.adm.um("state").at]'); ok('the story step, the Quill and the site survive a reload', sv[0] == 7 && sv[1] == 1 && sv[2][0] == a[0] && sv[2][1] == a[1], sv);
 // PART 2: the Main Story tab + clue board, and the Blank in the Frontier
 await D('wm.adm.um("open")'); const pn = await D('const P = wm.dbg().p3.panel()(); return {t:P.title, sub:P.sub, rows:P.rows.map(r => r.n)}'); ok('the story panel lists the Prologue, 8 acts, the finale and a clue board with all 6 prologue clues', /Unmapped/.test(pn.t) && /6 \/ 14 clues/.test(pn.sub) && pn.rows.filter(n => /^(Act |Prologue|Finale)/.test(n)).length == 10 && pn.rows.includes('A bored doodle'), [pn.sub, pn.rows.length]);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/um-board.png'}); await D('wm.dbg().p3.closePanel()');
 ok('the HUD and compass now carry the story', /war council/.test(await D(`return wm.adm.um("state").goal`)));
 await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); });
 const z0 = await D(`wm.adm.blank('tp', 'f_glacier0'); for (let i = 0; i < 3; i++) d.update(.05); const sh = wm.adm.blank('shapes', 'f_glacier0'); return {live:wm.adm.blank('live', 'f_glacier0'), cur:wm.adm.blank('state').cur, n:sh.length}`); ok('an unmapped Frontier region has a Blank patch; stepping in wakes its shapes', z0.live && z0.cur == 'f_glacier0' && z0.n == 3, z0);
 await p.waitForTimeout(300); await p.screenshot({path:__dirname + '/art/um-blank.png'});
 const im = await D(`const f = d.foes().find(q => q.bl); const h0 = f.hp; wm.dbg().p3.hurtFoeT(f, 1); const h1 = f.hp; wm.adm.quill('ink'); wm.adm.quill('draw', f.x - 60, f.y + 30, f.x + 60, f.y + 30); const out = f.out > 0; wm.dbg().p3.hurtFoeT(f, 1); return [h0, h1, out, f.hp]`); ok('a shape can’t be hurt until a Quill stroke beside it outlines it', im[0] == im[1] && im[2] && im[3] < im[1], im);
 await p.waitForTimeout(200); await p.screenshot({path:__dirname + '/art/um-outline.png'});
 const cl = await D(`const i0 = wm.adm.quill('state').ink, f0 = window.Arcade._dbg.snow().PERM.frost; d.foes().forEach(f => { if (f.bl) { f.hp = 0; f.dead = 1; } }); for (let i = 0; i < 3; i++) d.update(.05); return {live:wm.adm.blank('live', 'f_glacier0'), ink:wm.adm.quill('state').ink - i0, frost:window.Arcade._dbg.snow().PERM.frost - f0}`); ok('clearing the patch pays Frost Crystals + ink and quiets it for the day', !cl.live && cl.ink > 0 && cl.frost > 0, cl);
 const mp = await D(`const a = wm.adm.blank('live', 'f_glacier1'); wm.adm.maps('give', 'f_glacier1'); return [a, wm.adm.blank('live', 'f_glacier1')]`); ok('buying a region’s map removes its Blank patch for good', mp[0] === true && mp[1] === false, mp);
 // a REAL mouse drag (and a touch drag) draws too
 await D(`const a = wm.adm.um('state').at; d.p.x = (a[0] + .5)*48; d.p.y = (a[1] + 5.5)*48; d.foes().forEach(f => f.dead = 1); wm.adm.quill('ink'); for (let i = 0; i < 20; i++) d.update(.05)`); await p.waitForTimeout(400); await p.keyboard.press('9'); await p.waitForTimeout(150);
 await p.evaluate(() => { document.querySelectorAll('.wlw-pop, .wlq-ov').forEach(n => n.remove()); }); await p.waitForTimeout(100);
 await p.mouse.move(683, 400); await p.mouse.down(); await p.mouse.move(683, 340, {steps:4}); await p.mouse.move(683, 270, {steps:4}); await p.waitForTimeout(120); await p.screenshot({path:__dirname + '/art/um-drag.png'}); await p.mouse.up(); await p.waitForTimeout(150);
 const md = await D('return wm.adm.quill("state")'); ok('dragging the mouse with the Quill out draws a bridge', md.strokes.some(q => q.kind == 'bridge' && q.t > 19) && md.ink < 100, md);
 await p.keyboard.press('9'); ok('9 puts the Quill away', (await D('return wm.adm.quill("state").on')) === false);
 ok('no errors', errs.filter(e => !e.includes('Failed to load')).length == 0, errs.slice(0, 3)); await b.close(); })();

// BOUNCE UP: SKYWARD, 25h: Sky Map + waystones + travel, the goal arrow, a class from the Skills page (bounce-rpg-map.js)
const L = require('./lib.js');
(async()=>{ const {b, p, errs, app} = await L.start({ctx:{viewport:{width:1366, height:768}}}); let fails = 0; const ok = (n, c, v) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (v !== undefined ? ' → ' + JSON.stringify(v).slice(0, 300) : '')); };
 const E = s => p.evaluate(s), W = ms => p.waitForTimeout(ms), H = 'const d = window.Arcade.bounceSky.dbg(), M = window.Arcade.bounceMap, J = window.Arcade.bounceJournal, S = d.S(), C = window.Arcade.bounceCore, Z = window.Arcade.bounceZones;';
 await E('localStorage.setItem("wl-sky-preview", "1")'); await E(app + '.open("bounce")'); await W(900); await p.keyboard.press('2'); await W(1500); await p.keyboard.press('1'); await W(300); await p.keyboard.press('Enter'); await W(250);
 let r = await E('(()=>{ ' + H + ' return {nl:S.nl, cls:S.cls || null, map:!!M}; })()'); ok('a new save has an empty waystone list', r.map && Array.isArray(r.nl) && r.nl.length == 0, r);
 r = await E('(()=>{ ' + H + ' const a = M.add(S, {x:1000, y:-3000}), b2 = M.add(S, {x:1000, y:-3000}), c = M.add(S, {x:5520, y:-6100}), e = M.add(S, {x:3000, y:-24000}); return {a, b:b2, c, n:S.nl.length, ys:S.nl.map(q => q.y)}; })()');
 ok('a found nest is stored once, lowest first', r.a && !r.b && r.c && r.n == 3 && r.ys.join() == '-3000,-6100,-24000', r);
 r = await E('(()=>{ ' + H + ' const o = {nest:{x:7, y:-900}, nests:2, seen:{puffton:1}}; M.seed(o, Z.TOWN.inn); const o2 = {nest:{x:1, y:0}, nests:0, seen:{}}; M.seed(o2, Z.TOWN.inn); return {old:o.nl.length, fresh:o2.nl.length}; })()');
 ok('an old save starts with its last nest and Puffton; a fresh one with none', r.old == 2 && r.fresh == 0, r);
 r = await E('(()=>{ ' + H + ' d.set("pause"); const i = d.MENU.findIndex(m => m[0] == "Map"), bx = d.menuBox(i); d.tap(bx.x + 20, bx.y + 20); const st1 = d.st(); d.draw(); const I = d.mapInfo(); return {st1, i, topY:I.topY}; })()'); ok('the Map row opens the map', r.st1 == 'map', r);
 await p.screenshot({path:'dev-tests/art/sky-map.png'});
 r = await E('(()=>{ ' + H + ' const I = d.mapInfo(); const R = {x:86, y:58, w:480 - 172, h:560 - 210}; const n = S.nl[2]; const x = R.x + n.x/I.WW*R.w, y = R.y + R.h - n.y/I.topY*R.h; d.tap(x, y); const sel = d.mapSel(); d.draw(); const gb = M.goBox(480, 560); d.tap(gb.x + 20, gb.y + 20); const P = d.p(); return {sel, st:d.st(), px:Math.round(P.x), py:Math.round(P.y), nest:S.nest, msg:d.msg()}; })()');
 ok('tap a waystone, then Travel: you are at that nest (2,400 m), it is your nest now, and the game goes on', r.sel == 2 && r.st == 'play' && r.px == 3000 && Math.abs(r.py + 24030) < 2 && r.nest.y == -24000 && /2,400 m/.test(r.msg), r);
 r = await E('(()=>{ ' + H + ' const P = d.p(); P.x = 600; P.y = -500; const I = d.mapInfo(); const t0 = M.target(S, I, J.next(S, {m:50, top:2500})); S.boss = {crow:1}; const t1 = M.target(S, I, J.next(S, {m:50, top:2500})); P.y = -9000; S.seen.puffton = 1; const t2 = M.target(S, d.mapInfo(), J.next(S, {m:900, top:2500})); S.boss = {}; return {t0, t1, t2, ax:(Z.ARENA.cx0 + Z.ARENA.cx1 + 1)*240}; })()');
 ok('the arrow points at the Big Crow until he is beaten, then up to Puffton, then to Windy Heights', r.t0.n == 'Big Crow' && r.t0.x == r.ax && r.t1.n == 'Puffton' && r.t1.x == 5520 && r.t2.n == 'Windy Heights', r);
 // a class from the Skills page, no Puffton, no Crow
 r = await E('(()=>{ ' + H + ' d.set("skills"); d.draw(); const bx = M.clsBox(1, 480); d.tap(bx.x + 20, bx.y + 20); const c1 = S.cls || null; d.tap(bx.x + 20, bx.y + 20); return {c1, cls:S.cls, sp:S.sp, id:Object.keys(C.CLASSES)[1], coins:S.coins}; })()');
 ok('Skills page with no class: tap a class to read it, tap again to take it: free, 3 skill points', r.c1 == null && r.cls == r.id && r.sp >= 3, r);
 await E('(()=>{ ' + H + ' d.draw(); })()'); await p.screenshot({path:'dev-tests/art/sky-skills.png'});
 r = await E('(()=>{ ' + H + ' d.set("play"); d.persist && d.persist(); return 1; })()'); await p.keyboard.press('p'); await W(200); await p.keyboard.press('p'); await W(200);
 await p.reload(); await W(4000); await E('localStorage.setItem("wl-sky-preview", "1")'); await E(app + '.open("bounce")'); await W(900); await p.keyboard.press('2'); await W(1500); await p.keyboard.press('1'); await W(400);
 r = await E('(()=>{ ' + H + ' return {n:S && S.nl && S.nl.length, cls:S && S.cls, nest:S && S.nest}; })()'); ok('after a reload: the waystones, the class and the nest are still there', r.n >= 3 && !!r.cls && r.nest && r.nest.y == -24000, r);
 const e2 = errs.filter(e => !/ERR_FAILED|Failed to load/.test(e)); ok('no page errors', e2.length == 0, e2.slice(0, 3));
 console.log(fails ? 'FAILS: ' + fails : 'ALL PASS'); await b.close(); })();

// Games Polish, lap 1: Crate Camp (39c). Drawn camp, slide and bump, the solved-level gap, Finish asks twice, How to play card, records, camper looks, Caps Lock, touch, the save after a reload.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(), hr = w.parentElement.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, hx:hr.left, hw:hr.width, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect(); return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pieces:[...c.querySelectorAll('[data-piece]')].map(e => e.dataset.piece).join(), lv:[...c.querySelectorAll('[data-lv]')].map(e => e.textContent).join(), recs:[...c.querySelectorAll('[data-rec]')].map(e => e.textContent).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cc-card]'));
 // solve the level on the table with the game's own solver, played through the real move(): returns the state right after the last push
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, k = nx+','+ny; if (k in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[k] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let k = tx+','+ty; while (prev[k]) { const [x, y, dx, dy] = prev[k]; st.unshift([dx, dy]); k = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens on the start screen, records empty, plain camper', r.st == 'ready' && !r.rec.bs && r.look == 'plain' && !r.recBad && !r.one, r);
 ok('the game is centred in its space', Math.abs((B.x + B.w/2) - (B.hx + B.hw/2)) < 2, B);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 await p.keyboard.press('r'); r = await H('return g'); ok('R on the start screen does nothing', r.st == 'ready' && r.moves == 0);
 await p.mouse.click(...at(B, r.HB.x + r.HB.w/2, r.HB.y + r.HB.h/2)); await p.waitForTimeout(250);
 r = await card(p);
 if (r) console.log('   card', r.pieces, r.lv, r.recs, r.sks, r.emoji);
 ok('the How to play button opens the card: rules, pieces, 12 levels, records, campers, no emoji', r && /How to play/.test(r.txt) && /never pull/.test(r.txt) && /asks twice/.test(r.txt) && /still counts as a move/.test(r.txt) && r.pieces == 'Crate,Circle,Home,Rock wall' && r.lv == Array(12).fill('-').join() && r.recs == '0,0,0,0' && r.sks == 'plain1,scarf0,hat0,star0,lamp0,medal0,moon0,fly0' && !r.emoji, r);
 ok('the card fits without scrolling and its button is on screen', r && r.sh <= r.ch + 1 && r.okVis, r && [r.sh, r.ch]);
 ok('the card did not start a game', (await H('return g.st')) == 'ready');
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && !!(await p.evaluate(() => !!window.Arcade._dbg.crate)) && (await H('return g.st')) == 'ready');
 await H('h.help(); return 1'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200);
 ok('Space on the card closes it and does not start a game', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 // start, level 1
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(300); r = await H('return g');
 ok('a click starts level 1', r.st == 'play' && r.lvl == 0 && r.moves == 0 && r.score == 0, r);
 await H('h.help(); return 1'); ok('the card cannot open during play', !(await hasCard(p)));
 await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('walking into a wall is a bump, not a move', r.moves == 0 && r.aP && r.face[0] == -1, r);
 await p.waitForTimeout(300);
 await p.keyboard.press('ArrowRight'); r = await H('return g');
 ok('the push that solves level 1: points, banner, sparks, a slide, and the board waits', r.won && r.lvl == 1 && r.solved == 1 && r.score == 430 && /LEVEL 1 DONE/.test(r.ban) && /1 moves/.test(r.ban) && r.parts > 0 && r.aC && r.pulses == 1 && r.rec.bm[0] == 1, r);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('z'); await p.keyboard.press('r'); r = await H('return g');
 ok('keys in the gap after a solved level do not count the level again', r.lvl == 1 && r.solved == 1 && r.score == 430 && r.won, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.waitForTimeout(1100); r = await H('return g');
 ok('level 2 is on the table', !r.won && r.lvl == 1 && r.moves == 0 && r.map.join('').includes('$'), r);
 // Caps Lock letters, undo, restart
 await p.keyboard.press('D'); r = await H('return g'); ok('a capital D moves (Caps Lock)', r.moves == 1 && r.P.x == 2, r);
 await p.keyboard.press('Z'); r = await H('return g'); ok('Z takes the step back and still counts a move', r.P.x == 1 && r.moves == 2 && r.hist == 0, r);
 await p.keyboard.press('d'); await p.keyboard.press('d'); r = await H('return g'); ok('a crate pushed onto a circle: pop text and pulse', r.map[1][4] == '*' && r.pops.join() == '1 to go' && r.pulses == 1, r);
 await p.keyboard.press('R'); r = await H('return g'); ok('R restarts the level', r.moves == 0 && r.map[1][4] == '.' && r.P.x == 1, r);
 // Animations off: no slide, no sparks
 await p.waitForTimeout(1000); await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.keyboard.press('d'); await p.keyboard.press('d'); r = await H('return g');
 ok('Animations off: no slide and no sparks, the move still happens', !r.aP && !r.aC && r.parts == 0 && r.map[1][4] == '*', r);
 await p.evaluate(() => { window.Arcade.lowFx = false; });
 // Finish asks twice
 await p.mouse.click(...at(B, 400, 497)); r = await H('return g'); ok('Finish asks first', r.st == 'play' && r.finT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await H('h.set({finT:0}); return 1');
 await p.mouse.click(...at(B, 80, 497)); r = await H('return g'); ok('the Undo button undoes', r.map[1][4] == '.' && r.st == 'play', r);
 await p.mouse.click(...at(B, 240, 497)); r = await H('return g'); ok('the Restart button restarts', r.moves == 0, r);
 // a tap beside the camper moves; a tap on the camper does not
 let G = r.geo; await p.mouse.click(...at(B, G.ox + (r.P.x + .5)*G.S, G.oy + (r.P.y + .5)*G.S)); r = await H('return g'); ok('a tap on the camper is not a move', r.moves == 0, r);
 await p.mouse.click(...at(B, G.ox + (r.P.x + .5)*G.S, G.oy + (r.P.y + 1.5)*G.S)); r = await H('return g'); ok('a tap below the camper steps down', r.moves == 1 && r.P.y == 2, r);
 // solve levels 2 and 3 with the solver: Scarf at 3 different levels
 r = await solve(H); ok('level 2 solved by the solver path', r.won && r.lvl == 2 && r.solved == 2, r); await p.waitForTimeout(1100);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await solve(H); ok('level 3 solved: the Scarf is earned and worn', r.lvl == 3 && r.look == 'scarf' && r.newSk == 'Scarf' && [r.ban].concat(r.banQ).some(s => /NEW LOOK: SCARF/.test(s)), r); await p.waitForTimeout(1100);
 const sc3 = r.score;
 // hint still works
 await H('h.hint(); return 1'); await p.waitForTimeout(1800); r = await H('return g'); ok('a hint walks and pushes', r.moves > 0 && /Push the glowing crate/.test(r.hintT > 0 ? 'Push the glowing crate' : '') , r);
 for (let i = 0; i < 30; i++) { if (!(await H('return h.s().busy'))) break; await p.waitForTimeout(150); }
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // a bigger level for the picture
 await H('h.go(7); return 1'); await p.waitForTimeout(300); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await H('h.go(3); return 1'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); r = await H('return g'); const mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|'), P:r.P, score:r.score};
 // reload and resume
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800);
 B = await box(p); r = await H('return g');
 ok('after a reload the saved game is offered, with the records and the Scarf', r.st == 'ready' && r.skip && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.score == mid.score && r.look == 'scarf' && r.rec.bm[0] == 1 && r.one, [r, mid]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('r'); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('R then Space goes on with the saved game (R used to throw it away)', r.st == 'play' && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.score == mid.score, r);
 // game over: Finish twice, the end screen guard
 await p.keyboard.press('n'); await p.keyboard.press('n'); r = await H('return g'); ok('N twice finishes', r.st == 'over' && r.overT > 0 && r.rec.g == 1 && r.rec.bs == mid.score, r);
 await p.keyboard.press(' '); await p.mouse.click(...at(B, 240, 100)); r = await H('return g'); ok('the end screen cannot be skipped at once', r.st == 'over', r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 r = await H('return g'); ok('the end screen offers Start at level 1', r.one, r);
 await p.mouse.click(...at(B, r.OB.x + r.OB.w/2, r.OB.y + r.OB.h/2)); r = await H('return g'); ok('Start at level 1 starts at level 1', r.st == 'play' && r.lvl == 0 && r.score == 0, r);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); await p.keyboard.press(' '); r = await H('return g');
 ok('Space goes on from the furthest level reached', r.st == 'play' && r.lvl == 3, r);
 // records never get worse: solve level 1 slowly
 await H('h.go(0); h.move(-1,0); return 1'); await p.keyboard.press('z'); await p.keyboard.press('ArrowRight'); r = await H('return g'); ok('a slower solve does not replace the best', r.rec.bm[0] == 1 && r.won, r);
 await p.waitForTimeout(1100);
 // the card: pick a camper
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); await H('h.help(); return 1'); await p.waitForTimeout(200); r = await card(p);
 ok('the card shows the best moves and the open Scarf', r && /^1,\d+,\d+(,-){9}$/.test(r.lv) && r.sks == 'plain1,scarf1,hat0,star0,lamp0,medal0,moon0,fly0', r);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(200); r = await H('return g'); ok('picking Plain puts it on and keeps the card open', r.look == 'plain' && r.helpOpen, r);
 await p.click('[data-sk=hat]', {force:true}); r = await H('return g'); ok('a camper that is not earned cannot be picked', r.look == 'plain', r);
 await p.click('[data-gp=cc-ok]'); 
 // every level, start to end, by the game's own solver through the real move(): Ranger Hat at 6, Gold Star and the end screen at 12
 await p.waitForTimeout(300); await p.keyboard.press('1'); r = await H('return g'); ok('1 starts a game at level 1', r.st == 'play' && r.lvl == 0 && r.score == 0, r);
 let bad = '', hatAt = -1;
 for (let i = 0; i < 12; i++) { r = await solve(H); if (r.bad || r.solved != i + 1) { bad = 'level ' + (i + 1) + ' ' + JSON.stringify(r.bad || [r.solved, r.lvl, r.st]); break; } if (hatAt < 0 && r.look == 'hat') hatAt = i + 1; if (i == 7 && shot) await p.screenshot({path:shot.replace('.png','-14.png'), clip:clip(B)}); if (i < 11) await p.waitForTimeout(1050); }
 ok('all 12 levels can be solved one after another', !bad, bad);
 ok('the Ranger Hat arrives at 6 different levels', hatAt == 6, hatAt);
 ok('after level 12: the end screen, Gold Star, 12 of 12', r.st == 'over' && r.look == 'star' && Object.keys(r.rec.bm).length == 12 && r.solved == 12 && r.overT > 0, r);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-15.png'), clip:clip(B)});
 await p.keyboard.press('1'); await p.waitForTimeout(200); if (shot) await p.screenshot({path:shot.replace('.png','-16.png'), clip:clip(B)});
 // an unreadable record file is left alone
 await p.evaluate(a => { eval(a).closeGame ? 0 : 0; }, app).catch(() => {});
 await p.evaluate(() => { localStorage.setItem('wl-crate-rec', '{oops'); }); await p.reload(); await p.waitForTimeout(5000); await p.evaluate(() => { localStorage.setItem('wl-crate-rec', '{oops'); }); await open(p, app); await resume(p); await p.waitForTimeout(500);
 r = await H('return g'); ok('an unreadable record file: the game still opens', r.recBad && r.look == 'plain', r);
 await p.keyboard.press(' '); await p.waitForTimeout(100); await H('h.go(0); return 1'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
 ok('and the file is never written over', (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == '{oops');
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  ok('phone: touch wording', r2.touch === true, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
  await q.touchscreen.tap(...at(B2, 240, 120)); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap starts', r2.st == 'play' && r2.moves == 0, r2);
  const G2 = r2.geo; await q.touchscreen.tap(...at(B2, G2.ox + (r2.P.x + 1.5)*G2.S, G2.oy + (r2.P.y + .5)*G2.S)); await q.waitForTimeout(200); r2 = await H2('return g');
  ok('phone: a tap beside the camper pushes the crate home', r2.won && r2.lvl == 1 && r2.score == 430, r2);
  await q.waitForTimeout(1100);
  // a swipe by synthetic pointer events
  const sw = async (x1, y1, x2, y2) => q.evaluate(([a, b, c, d]) => { const cv = document.querySelector('[data-gp=cc-wrap] canvas'); const ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, {clientX:x, clientY:y, pointerId:7, pointerType:'touch', bubbles:true})); ev('pointerdown', a, b); ev('pointermove', c, d); ev('pointerup', c, d); }, [x1, y1, x2, y2]);
  await sw(...at(B2, 200, 300), ...at(B2, 200, 380)); r2 = await H2('return g'); ok('phone: a swipe down steps down', r2.moves == 1 && r2.P.y == 2, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-12.png')});
  await q.touchscreen.tap(...at(B2, 400, 497)); r2 = await H2('return g'); ok('phone: Finish asks first', r2.st == 'play' && r2.finT > 0, r2);
  await q.touchscreen.tap(...at(B2, 400, 497)); r2 = await H2('return g'); ok('phone: a second tap finishes', r2.st == 'over', r2);
  await q.waitForTimeout(900); r2 = await H2('return g'); await q.touchscreen.tap(...at(B2, r2.HB.x + r2.HB.w/2, r2.HB.y + r2.HB.h/2)); await q.waitForTimeout(300);
  const c2 = await card(q); ok('phone: the card opens, fits the width, button on screen', c2 && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-13.png')});
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

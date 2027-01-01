// Games Polish, lap 2: Crate Camp (41m). Night Camp (8 new levels checked by the solver, lock, card page, play, lanterns, the Lantern camper, no points / tickets / save / classic records),
// hold a swipe to keep walking, a saved game that is handed back while it waits, Start at level 1 asks before it drops a saved game, a save that cannot be read, the camp props, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect(), has = s => !!c.querySelector('[data-gp=' + s + ']');
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pieces:has('cc-pieces'), lock:has('cc-nlock'), wait:has('cc-nwait'), tot:(c.querySelector('[data-gp=cc-ntot]') || {}).textContent || '',
     nl:[...c.querySelectorAll('[data-nl]')].map(e => e.dataset.open + ':' + e.dataset.best).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cc-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['sokoban'] || null)`);
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, k = nx+','+ny; if (k in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[k] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let k = tx+','+ty; while (prev[k]) { const [x, y, dx, dy] = prev[k]; st.unshift([dx, dy]); k = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 await open(p, app);
 let B = await box(p), r = await H('return g');
 ok('opens in Crate Camp, Night Camp locked, nothing kept', r.st == 'ready' && r.mode == 'c' && !r.nightOpen && r.nightN == 0 && !r.keep && !r.bad, r);
 ok('the camp is drawn around the small first level', /tent/.test(r.props) && /fire/.test(r.props) && /pine/.test(r.props) && /logs/.test(r.props), r.props);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the eight night levels, by the game's own solver
 const lv = await H('return h.lv2().map(L => { const q = h.solveLv(L); return [q.cr, q.tg, q.sol.path ? q.sol.path.length : -1, L.length, Math.max(...L.map(x => x.length))]; })');
 console.log('   night levels [crates, circles, pushes, rows, cols]', JSON.stringify(lv));
 ok('12 night levels (47b: 8 and the four of Deep Night): crates = circles, every one has a solution, none bigger than 10 x 9', lv.length == 12 && lv.every(q => q[0] == q[1] && q[0] > 0 && q[2] > 0 && q[3] <= 9 && q[4] <= 10), lv);
 // locked
 ok('h.night while locked is refused', (await H('return h.night(0)')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(250); let c = await card(p);
 ok('the Night Camp button opens the card on its page: locked note, 12 closed levels, no emoji', c && c.lock && !c.wait && c.nl == Array(12).fill('0:0').join() && /pays no points and no tickets/.test(c.txt) && /0 of 4/.test(c.txt) && /Lanterns lit: 0\/12/.test(c.tot) && !c.emoji && !c.pieces, c);
 ok('the Night Camp page fits without scrolling', c && c.sh <= c.ch + 1 && c.okVis, c && [c.sh, c.ch]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.click('[data-nl="0"]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('a locked night level cannot be started', r.mode == 'c' && r.st == 'ready' && r.helpOpen, r);
 await p.click('[data-gp=cc-tab0]'); await p.waitForTimeout(200); c = await card(p);
 ok('the How to play tab: the old page, now with five campers, still fits', c && c.pieces && c.sks == 'plain1,scarf0,hat0,star0,lamp0,medal0,moon0,fly0' && c.sh <= c.ch + 1 && c.okVis && /never pull/.test(c.txt) && /keep walking/.test(c.txt), c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!window.Arcade._dbg.crate)) && (await H('return g.st')) == 'ready');
 // unlock: 4 different levels solved
 await H('h.set({rec:{bm:{0:1,1:9,2:9,3:9}, bs:777, n:4, pu:21, g:2}}); return 1'); r = await H('return g'); ok('4 different levels solved open Night Camp', r.nightOpen && r.look == 'plain', r);
 // hold a swipe to keep walking (level 4: an open room)
 await p.mouse.click(...at(B, 240, 120)); await p.waitForTimeout(250); await H('h.go(3); return 1'); await p.waitForTimeout(100); r = await H('return g');
 const s0 = at(B, 300, 150), s1 = at(B, 250, 152);
 await p.mouse.move(...s0); await p.mouse.down(); await p.mouse.move(...s1, {steps:3}); await p.waitForTimeout(950); let r1 = await H('return g');
 ok('a swipe that is held keeps walking and stops at the wall', r1.moves == 2 && r1.P.x == r.P.x - 2 && r1.P.y == r.P.y && r1.swipe == 3, [r.P, r1.P, r1.moves, r1.swipe]);
 await p.mouse.up(); await p.waitForTimeout(100); r1 = await H('return g'); ok('lifting the finger after a held walk adds no step', r1.moves == 2 && r1.swipe == -1, r1.moves);
 await p.mouse.move(...s1); await p.mouse.down(); await p.mouse.move(...s0, {steps:2}); await p.mouse.up(); await p.waitForTimeout(100); r1 = await H('return g'); ok('a quick swipe is still one step', r1.moves == 3 && r1.P.x == r.P.x - 1, [r1.moves, r1.P]);
 // held walk stops after one push: level 2, the camper walks right into a crate
 await H('h.go(1); return 1'); await p.mouse.move(...at(B, 200, 400)); await p.mouse.down(); await p.mouse.move(...at(B, 260, 402), {steps:3}); await p.waitForTimeout(1300); r1 = await H('return g'); await p.mouse.up();
 ok('a held walk stops after one push', r1.pushes == 1 && r1.moves == 2 && r1.swipe == 2, [r1.pushes, r1.moves, r1.swipe, r1.map]);
 ok('a game being played is a save; Night Camp cannot start in the middle of it', (await H('const s = h.snapNow(); return s && s.v == 1 && s.lvl == 1 && s.moves == 2')) && (await H('return h.night(0)')) === false);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); r = await H('return g');
 const t0 = await tix(), l0 = await live(), rec0 = JSON.stringify({bm:r.rec.bm, bs:r.rec.bs, n:r.rec.n, pu:r.rec.pu, g:r.rec.g}), sc0 = r.score;
 ok('the end screen has the Night Camp button and no save', r.st == 'over' && (await H('return h.snapNow()')) === null, r.st);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 // into Night Camp from the card
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(250); c = await card(p);
 ok('open: night 1 can be played, the others wait', c && !c.lock && !c.wait && c.nl == '1:0,' + Array(11).fill('0:0').join(), c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(250);   /* 49p: the card ignores presses for its first 0.35 s; on a fast machine the click came too early (the test failed on origin/main too) */
 await p.click('[data-nl="0"]'); await p.waitForTimeout(300); r = await H('return g');
 ok('night 1 starts: its own board, the card is gone', r.mode == 'n' && r.st == 'play' && r.lvl == 0 && r.moves == 0 && !r.helpOpen && r.map.join('|') == (await H('return h.lv2()[0].map(s => s.padEnd(7, " ").replace("@", " ")).join("|")')), r);
 ok('Night Camp is never a save', (await H('return h.snapNow()')) === null);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('z'); r = await H('return g'); ok('walking and Undo work at night', r.moves == 2, r.moves);
 await p.keyboard.press('r'); r = await solve(H);
 ok('night 1 solved: a lantern, its fewest moves, a banner, the board waits', r.won && r.nightN == 1 && r.rec.nb[0] == r.moves && r.rec.nn == 1 && /NIGHT 1 DONE/.test(r.ban) && /LANTERN LIT/.test(r.ban) && r.nDone == 1, r);
 ok('no points, no tickets, no arcade score, the Crate Camp records untouched', r.score == sc0 && (await tix()) == t0 && (await live()) == l0 && JSON.stringify({bm:r.rec.bm, bs:r.rec.bs, n:r.rec.n, pu:r.rec.pu, g:r.rec.g}) == rec0 && r.rec.np > 0, [r.score, sc0, await tix(), t0, await live(), l0, r.rec]);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('r'); r1 = await H('return g'); ok('keys in the gap after a night level do nothing', r1.won && r1.lvl == 0 && r1.rec.nn == 1, r1);
 await p.waitForTimeout(1100); r = await H('return g'); ok('night 2 comes next', !r.won && r.lvl == 1 && r.moves == 0 && r.mode == 'n', r);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)}); await p.evaluate(() => { window.Arcade.lowFx = false; });
 // Back to camp asks twice
 await p.mouse.click(...at(B, 400, 497)); r = await H('return g'); ok('Back to camp asks first', r.st == 'play' && r.finT > 0, r);
 await p.mouse.click(...at(B, 400, 497)); r = await H('return g'); ok('a second press leaves: the Night Camp end screen, not a game over', r.st == 'over' && r.mode == 'n' && r.overT > 0 && r.rec.g == JSON.parse(rec0).g && (await live()) == l0, r);
 await p.keyboard.press(' '); r = await H('return g'); ok('the end screen cannot be skipped at once', r.st == 'over' && r.mode == 'n');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(100); r = await H('return g'); ok('Space goes back to the Crate Camp start screen', r.st == 'ready' && r.mode == 'c' && !r.one == !(r.lvl > 0) , r);
 await p.waitForTimeout(500);
 // a slower solve never replaces the best
 const best1 = r.rec.nb[0]; await H('h.night(0); h.move(0,-1); h.move(0,1); return 1'); r = await solve(H); ok('a slower solve does not replace the fewest moves', r.rec.nb[0] == best1 && r.moves > best1 && r.rec.nn == 2 && !/LANTERN LIT/.test(r.ban), r);
 await p.waitForTimeout(1100);
 // all eight, one after another
 let bad = ''; for (let i = 1; i < 8; i++) { r = await solve(H); if (r.bad || !r.rec.nb[i]) { bad = 'night ' + (i + 1) + ' ' + JSON.stringify(r.bad || [r.lvl, r.st, r.rec.nb]); break; } if (i == 6 && shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)}); if (i < 7) await p.waitForTimeout(1050); }
 ok('all 8 night levels can be solved one after another', !bad, bad);
 ok('after night 8: 8 lanterns lit, the Lantern camper earned and worn, still no points (47b: night 9 follows, so the board waits)', r.won && r.st == 'play' && r.mode == 'n' && r.nightN == 8 && r.look == 'lamp' && r.newSk == 'Lantern' && r.score == sc0 && (await tix()) == t0 && (await live()) == l0 && JSON.stringify({bm:r.rec.bm, bs:r.rec.bs, n:r.rec.n, pu:r.rec.pu, g:r.rec.g}) == rec0, r);
 await p.waitForTimeout(1100); await p.keyboard.press('n'); await p.keyboard.press('n'); /* 47b: leave night 9 for the end screen */ await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await H('h.help(0); return 1'); await p.waitForTimeout(200); c = await card(p); ok('the card shows the Lantern camper open', c && /^plain1,scarf1,hat0,star0,lamp1,medal0,moon[01],fly0$/.test(c.sks) && c.sh <= c.ch + 1, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.click('[data-gp=cc-tab1]'); await p.waitForTimeout(200); c = await card(p); ok('the Night Camp page shows eight lit lanterns with their moves and still fits', c && /Lanterns lit: 8\/12/.test(c.tot) && /^(1:\d+,){8}1:0,0:0,0:0,0:0$/.test(c.nl) && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-11.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('back in Crate Camp', r.mode == 'c' && r.st == 'ready', r);
 // ---- a saved game that waits ----
 await p.keyboard.press(' '); await p.waitForTimeout(200); await H('h.go(3); return 1'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); r = await H('return g'); const mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|')};
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, with the lanterns and the Lantern camper', r.st == 'ready' && r.skip && r.keep && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.nightN == 8 && r.look == 'lamp', [r, mid]);
 ok('while it waits it is handed back as it was', await H('const s = h.snapNow(); return !!s && s.v == 1 && s.lvl == ' + mid.lvl + ' && s.moves == ' + mid.moves + ' && s.map.map(q => q.join("")).join("|") == ' + JSON.stringify(mid.map)));
 if (shot) await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)});
 const sv = await saved(); await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('closing the game from the start screen keeps the save', (await saved()) == sv && sv != 'null', [sv, await saved()]);
 await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g'); ok('and it is offered again', r.st == 'ready' && r.skip && r.moves == mid.moves, r);
 ok('Night Camp cannot start over a waiting saved game', (await H('return h.night(0)')) === false);
 await p.mouse.click(...at(B, r.NB.x + r.NB.w/2, r.NB.y + r.NB.h/2)); await p.waitForTimeout(250); c = await card(p); ok('its page says a saved game is waiting', c && c.wait && !c.lock, c);
 await p.click('[data-nl="0"]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('and its levels do not start', r.mode == 'c' && r.st == 'ready' && r.skip, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 await p.keyboard.press('1'); r = await H('return g'); ok('1 over a saved game asks first', r.st == 'ready' && r.skip && r.oneT > 0, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-13.png'), clip:clip(B)});
 await H('h.set({oneT:0}); return 1'); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space goes on with the saved game', r.st == 'play' && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && !r.keep, r);
 await p.keyboard.press('ArrowDown'); await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); r = await H('return g');
 await p.keyboard.press('1'); await p.keyboard.press('1'); await p.waitForTimeout(150); r = await H('return g'); ok('1 pressed twice starts at level 1', r.st == 'play' && r.lvl == 0 && r.score == 0 && !r.skip, r);
 // ---- a save that cannot be read ----
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700);
 await p.evaluate(`(()=>{ const a = ${app}; a.P = {...a.P, saves:{...a.P.saves, sokoban:{v:1, lvl:'four', score:90, solved:1, moves:2, note:'odd'}}}; })()`); const badJs = await saved();
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save that cannot be read is not used: the plain start screen', r.st == 'ready' && r.bad && !r.skip && !r.keep && r.moves == 0, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('and it is not thrown away when the game is closed', (await saved()) == badJs, await saved());
 await open(p, app); await resume(p); await p.waitForTimeout(700); await H('h.night(2); h.move(1,0); return 1'); r = await H('return g');
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(700); ok('nor by a night level', r.mode == 'n' && r.lvl == 2 && (await saved()) == badJs, [r.mode, await saved()]);
 // a save with a good level number but a broken board: the level comes fresh, the score stays
 await p.evaluate(`(()=>{ const a = ${app}; a.P = {...a.P, saves:{...a.P.saves, sokoban:{v:1, lvl:2, score:640, solved:2, moves:5, map:[['#','#'],['#',7]], P:{x:1, y:1}}}}; })()`);
 await open(p, app); await resume(p); await p.waitForTimeout(900); r = await H('return g');
 ok('a save with a broken board: the level comes fresh and the score stays', r.st == 'ready' && r.skip && r.lvl == 2 && r.score == 640 && r.moves == 0 && r.map.join('').includes('$'), r);
 await p.keyboard.press(' '); await p.waitForTimeout(200); await p.keyboard.press('ArrowLeft'); r = await H('return g'); ok('and it plays', r.st == 'play' && r.lvl == 2 && r.score == 640, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  await H2('h.set({rec:{bm:{0:1,1:9,2:9,3:9}}}); return 1');
  await q.touchscreen.tap(...at(B2, r2.NB.x + r2.NB.w/2, r2.NB.y + r2.NB.h/2)); await q.waitForTimeout(300); let c2 = await card(q);
  ok('phone: a tap on Night Camp opens its page, it fits the width, button on screen', c2 && !c2.lock && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji && c2.sh <= c2.ch + 1, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-14.png')});
  await q.tap('[data-nl="0"]'); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap starts night 1', r2.mode == 'n' && r2.st == 'play' && r2.lvl == 0, r2);
  const G2 = r2.geo; await q.touchscreen.tap(...at(B2, G2.ox + (r2.P.x + 1.5)*G2.S, G2.oy + (r2.P.y + .5)*G2.S)); await q.waitForTimeout(200); r2 = await H2('return g'); ok('phone: a tap beside the camper steps', r2.moves == 1, r2);
  if (shot) await q.screenshot({path:shot.replace('.png','-15.png')});
  await q.touchscreen.tap(...at(B2, 400, 497)); await q.touchscreen.tap(...at(B2, 400, 497)); r2 = await H2('return g'); ok('phone: Back to camp, tapped twice, leaves', r2.st == 'over' && r2.mode == 'n', r2);
  await q.waitForTimeout(900); await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap goes back to Crate Camp', r2.mode == 'c' && r2.st == 'ready', r2);
  await q.touchscreen.tap(...at(B2, r2.HB.x + r2.HB.w/2, r2.HB.y + r2.HB.h/2)); await q.waitForTimeout(300); c2 = await card(q); ok('phone: How to play fits with its tabs', c2 && c2.pieces && c2.okVis && c2.l >= -1 && c2.r <= c2.iw + 1, c2);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

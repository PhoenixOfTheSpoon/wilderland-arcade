// Games Polish, lap 3: Crate Camp (43f). Trail stars (read from the fewest-moves records; the fewest possible moves of all 12 levels are worked out again here),
// Practice (lock, card page, play, records, no points / tickets / save / level unlock), the Medal camper, Enter / Space on a focused card button, the slim hint line on tall levels, a reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
const optOf = Lv => { const W = Math.max(...Lv.map(r => r.length)), g = Lv.map(r => r.padEnd(W, ' ')), Hh = g.length, wall = [], goal = [], boxes = []; let p = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = g[y][x], i = y*W + x; wall[i] = c == '#'; goal[i] = c == '.' || c == '*' || c == '+'; if (c == '$' || c == '*') boxes.push(i); if (c == '@' || c == '+') p = i; }
  const key = (pp, bs) => pp + '|' + bs.join(','); let q = [[p, boxes.slice().sort((a, b) => a - b)]], d = 0; const seen = new Set([key(...q[0])]);
  while (q.length) { const nq = []; for (const [pp, bs] of q) { if (bs.every(v => goal[v])) return d; for (const dd of [1, -1, W, -W]) { const n = pp + dd; if (wall[n]) continue; let nb = bs; if (bs.includes(n)) { const t = n + dd; if (wall[t] || bs.includes(t)) continue; nb = bs.map(v => v == n ? t : v).sort((a, b) => a - b); } const k = key(n, nb); if (seen.has(k)) continue; seen.add(k); nq.push([n, nb]); } } q = nq; d++; } return -1; };
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect(), has = s => !!c.querySelector('[data-gp=' + s + ']'), tabs = [0, 1, 2].map(i => c.querySelector('[data-gp=cc-tab' + i + ']')).filter(Boolean).map(e => e.getBoundingClientRect());
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), pieces:has('cc-pieces'), plock:has('cc-plock'), pwait:has('cc-pwait'), night:has('cc-night'), tot:(c.querySelector('[data-gp=cc-ptot]') || {}).textContent || '',
     tabs:tabs.length, tabRow:tabs.length == 3 && Math.abs(tabs[0].top - tabs[2].top) < 2 && tabs[2].right <= r.right, pl:[...c.querySelectorAll('[data-pl]')].map(e => e.dataset.open + ':' + e.dataset.stars + ':' + e.dataset.best).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     skRow:(() => { const e = [...c.querySelectorAll('[data-sk]')].map(q => q.getBoundingClientRect()); return !e.length || (Math.abs(e[0].top - e[e.length - 1].top) < 2 && e.every(q => q.width > 46)); })()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cc-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['sokoban'] || null)`), gdata = () => p.evaluate(`JSON.stringify((${app}.P.gdata||{})['sokoban'] || null)`);
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, kk = nx+','+ny; if (kk in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[kk] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let kk = tx+','+ty; while (prev[kk]) { const [x, y, dx, dy] = prev[kk]; st.unshift([dx, dy]); kk = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('opens in Crate Camp with no stars and the Practice button inside the board', r.st == 'ready' && r.mode == 'c' && r.starN == 0 && r.PB && r.PB.y + r.PB.h < 516 && r.PB.y >= r.NB.y + r.NB.h, r.PB);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 // the fewest possible moves, worked out here again
 const lv = await H('return h.lv()'), opt = lv.map(optOf); console.log('   fewest possible moves', JSON.stringify(opt));
 ok('OPT in the game is the true fewest moves of all 12 levels', lv.length == 12 && JSON.stringify(opt) == JSON.stringify(r.OPT), [opt, r.OPT]);
 ok('3 stars always allow at least one spare move, 2 stars more than 3 stars', r.S3.every((v, i) => v > r.OPT[i] && r.S2[i] > v), [r.S3, r.S2]);
 // locked
 ok('h.practice with nothing solved is refused', (await H('return h.practice(0)')) === false && (await H('return g.mode')) == 'c');
 await p.mouse.click(...at(B, r.PB.x + r.PB.w/2, r.PB.y + r.PB.h/2)); await p.waitForTimeout(450); c = await card(p);
 ok('the Practice button opens the card on its page: note, 12 closed levels, no emoji', c && c.plock && !c.pwait && c.pl == Array(12).fill('0:0:0').join() && /pays no points and no tickets/.test(c.txt) && /Trail stars: 0\/36/.test(c.tot) && /24 of the 36/.test(c.txt) && !c.emoji && !c.pieces && !c.night, c);
 ok('three tabs on one line, the page fits without scrolling', c && c.tabs == 3 && c.tabRow && c.sh <= c.ch + 1 && c.okVis, c && [c.tabs, c.tabRow, c.sh, c.ch]);
 await p.click('[data-pl="0"]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('an unsolved level cannot be practised', r.mode == 'c' && r.st == 'ready' && r.helpOpen, r);
 // Enter / Space on a focused card button
 await p.evaluate(() => document.querySelector('[data-gp=cc-tab0]').focus()); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g');
 ok('Enter on the focused Night Camp tab opens that page (the card stays)', r.helpOpen && r.helpPage == 1 && (await p.evaluate(() => document.activeElement && document.activeElement.dataset.gp)) == 'cc-tab1', [r.helpOpen, r.helpPage]);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press(' '); await p.waitForTimeout(250); r = await H('return g'); c = await card(p);
 ok('Space on the focused How to play tab opens it: six campers on one line, still fits', r.helpOpen && r.helpPage == 0 && c && c.pieces && c.sks == 'plain1,scarf0,hat0,star0,lamp0,medal0,moon0,fly0' && c.skRow && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
 ok('Enter with no card button in focus still closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await H('h.help(2); return 1'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!window.Arcade._dbg.crate)) && (await H('return g.st')) == 'ready');
 // stars come from the records a player already has
 await H('h.set({rec:{bm:{0:1,1:9,2:30,3:14}, bs:777, n:4, pu:21, g:2}}); return 1'); r = await H('return g');
 ok('old records give stars at once: 3, 2, 1, 3', r.stars.join() == '3,2,1,3,0,0,0,0,0,0,0,0' && r.starN == 9 && r.look == 'plain', r.stars);
 await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.mouse.click(...at(B, r.PB.x + r.PB.w/2, r.PB.y + r.PB.h/2)); await p.waitForTimeout(450); c = await card(p);
 ok('the page shows them and still fits', c && !c.plock && /Trail stars: 9\/36/.test(c.tot) && c.pl.startsWith('1:3:1,1:2:9,1:1:30,1:3:14,0:0:0') && /star at 7/.test(c.txt) && /star at 13/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 const t0 = await tix(), l0 = await live(), gd0 = await gdata(), rec0 = r.rec, sc0 = r.score;
 // play level 3 (index 2) in practice
 await p.click('[data-pl="2"]'); await p.waitForTimeout(300); r = await H('return g');
 ok('a click starts level 3 in Practice: the signpost stands, no save', r.mode == 'p' && r.st == 'play' && r.lvl == 2 && r.moves == 0 && !r.helpOpen && /sign/.test(r.props) && (await H('return h.snapNow()')) === null, r);
 ok('Night Camp and another practice cannot start in the middle', (await H('return h.night(0)')) === false && (await H('return h.practice(0)')) === false);
 await p.keyboard.press('ArrowLeft'); await p.keyboard.press('z'); r = await H('return g'); ok('walking into a crate and Undo work in Practice (Undo counts a move)', r.moves == 2, r.moves);
 await p.keyboard.press('r'); r = await H('return g'); ok('Restart starts the count again', r.moves == 0 && r.st == 'play', r.moves);
 for (let i = 0; i < 5; i++) { await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowUp'); } r = await H('return g'); ok('Practice says so when the third star slips away (level 3: after move 9)', r.moves == 10 && r.pops.includes('2 stars now') && r.S3[2] == 9, [r.moves, r.pops, r.P]);
 await p.keyboard.press('r');
 await p.waitForTimeout(150); if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 r = await solve(H);
 ok('solved by the solver path: the end screen, a better record, new stars', r.st == 'over' && r.mode == 'p' && r.prMv == r.moves && r.prBest && r.rec.bm[2] == r.moves && r.moves < 30 && r.prGain >= 1 && r.stars[2] == 1 + r.prGain && r.rec.pn == 1, [r.st, r.moves, r.prGain, r.stars, r.rec]);
 ok('Practice paid nothing and moved nothing else', (await tix()) == t0 && (await live()) == l0 && (await gdata()) == gd0 && r.score == sc0 && r.rec.bs == rec0.bs && r.rec.n == rec0.n && r.rec.g == rec0.g && r.solved == 0 && (await H('return h.snapNow()')) === null, [await tix(), t0, await live(), l0, await gdata(), gd0, r.rec]);
 await p.keyboard.press(' '); await p.waitForTimeout(100); ok('the end screen cannot be skipped in its first 0.7 s', (await H('return g.st')) == 'over');
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 // a worse practice lowers nothing
 const best2 = r.rec.bm[2], sN = r.starN; await p.mouse.click(...at(B, r.PB.x + r.PB.w/2, r.PB.y + r.PB.h/2)); await p.waitForTimeout(450); await p.click('[data-pl="2"]'); await p.waitForTimeout(300);
 await H('h.move(1,0); h.move(-1,0); h.move(0,1); h.move(0,-1); h.move(1,0); h.move(-1,0); h.move(0,1); h.move(0,-1); h.move(1,0); h.move(-1,0); return 1'); r = await solve(H);
 ok('a slower solve replaces nothing', r.st == 'over' && r.rec.bm[2] == best2 && r.moves > best2 && !r.prBest && r.prGain == 0 && r.starN == sN && r.rec.pn == 2, [r.moves, best2, r.rec]);
 await p.waitForTimeout(900);
 // Back to camp in the middle
 await H('h.practice(3); return 1'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('n'); r = await H('return g'); ok('N asks once in Practice', r.st == 'play' && r.finT > 0, r.finT);
 await p.keyboard.press('n'); r = await H('return g'); ok('N again leaves: the end screen says unsolved, the record stays', r.st == 'over' && r.mode == 'p' && r.prMv == 0 && r.rec.bm[3] == 14, r);
 await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space goes back to Crate Camp', r.mode == 'c' && r.st == 'ready' && !/sign/.test(r.props), r);
 // the Medal camper at 24 stars
 await H('h.set({rec:{bm:{0:1,1:6,2:8,3:15,4:34,5:30,6:18,7:99,8:99}}}); return 1'); r = await H('return g');
 ok('23 stars: the Medal is still closed', r.starN == 23 && r.look != 'medal', [r.starN, r.stars]);
 await H('h.practice(7); return 1'); r = await solve(H);
 ok('a practice that brings star 24 earns and wears the Medal', r.st == 'over' && r.starN >= 24 && r.look == 'medal' && r.newSk == 'Medal' && r.rec.sk == 'medal', [r.starN, r.look, r.newSk, r.moves]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-7.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(500); await H('h.help(0); return 1'); await p.waitForTimeout(200); c = await card(p);
 ok('the card shows the Medal camper open and still fits', c && /medal1,moon0,fly0$/.test(c.sks) && c.skRow && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // the normal game: plays and scores as before, tells about a star
 await p.keyboard.press('1'); await p.waitForTimeout(200); r = await H('return g'); ok('the normal game starts at level 1 as before', r.st == 'play' && r.mode == 'c' && r.lvl == 0 && r.score == 0, r);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); r = await H('return g');
 ok('level 1 pays what it always paid (430) and no star banner for a record that did not rise', r.score == 430 && r.won && ![r.ban].concat(r.banQ).some(s => /TRAIL STARS/.test(s)), [r.score, r.ban, r.banQ]);
 await p.waitForTimeout(1100); await H('h.set({rec:{bm:{...g.rec.bm, 1:40}}}); return 1'); r = await solve(H);
 ok('level 2 solved better in the normal game: the star banner comes', r.won && r.solved == 2 && [r.ban].concat(r.banQ).some(s => /TRAIL STARS: \d OF 3/.test(s)) && r.stars[1] >= 2, [r.ban, r.banQ, r.stars]);
 await p.waitForTimeout(1100); await H('h.set({rec:{bm:{...g.rec.bm, 1:6}}}); return 1'); r = await H('return g'); const snap = await H('return h.snapNow()');
 ok('the save has the same seven fields as before', snap && Object.keys(snap).sort().join() == 'P,lvl,map,moves,score,solved,v' && snap.lvl == 2, snap && Object.keys(snap));
 // the slim hint line on a tall level (level 8 has 9 rows)
 await H('h.go(7); h.hintMsg("Push the glowing crate left · 9 pushes to go", 30); return 1'); await p.waitForTimeout(200); r = await H('return g');
 ok('level 8 is a tall level', r.geo.oy + r.map.length*r.geo.S > 520 - 86, r.geo);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 await H('h.hintMsg("", 0); h.go(2); return 1'); await p.keyboard.press('ArrowLeft'); r = await H('return g'); const mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|')};
 // reload
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, with the stars and the Medal camper', r.st == 'ready' && r.skip && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.starN >= 24 && r.look == 'medal' && r.rec.pn == 3, [r.st, r.skip, r.lvl, r.moves, r.starN, r.look, r.rec]);
 ok('Practice cannot start over a waiting saved game', (await H('return h.practice(0)')) === false);
 await p.mouse.click(...at(B, r.PB.x + r.PB.w/2, r.PB.y + r.PB.h/2)); await p.waitForTimeout(450); c = await card(p); ok('its page says a saved game is waiting', c && c.pwait && !c.plock, c);
 await p.click('[data-pl="0"]', {force:true}); await p.waitForTimeout(150); r = await H('return g'); ok('and its levels do not start', r.mode == 'c' && r.st == 'ready' && r.skip, r);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space goes on with the saved game', r.st == 'play' && r.mode == 'c' && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map, r);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  await H2('h.set({rec:{bm:{0:1,1:9,2:9,3:20}}}); return 1');
  await q.touchscreen.tap(...at(B2, r2.PB.x + r2.PB.w/2, r2.PB.y + r2.PB.h/2)); await q.waitForTimeout(300); let c2 = await card(q);
  ok('phone: a tap on Practice opens its page, it fits the width, button on screen', c2 && !c2.plock && c2.tabs == 3 && c2.tabRow && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji && c2.sh <= c2.ch + 1, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-10.png')});
  await q.tap('[data-pl="1"]'); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap starts level 2 in Practice', r2.mode == 'p' && r2.st == 'play' && r2.lvl == 1, r2);
  const G2 = r2.geo; await q.touchscreen.tap(...at(B2, G2.ox + (r2.P.x + 1.5)*G2.S, G2.oy + (r2.P.y + .5)*G2.S)); await q.waitForTimeout(200); r2 = await H2('return g'); ok('phone: a tap beside the camper steps', r2.moves == 1, r2);
  await q.touchscreen.tap(...at(B2, 400, 497)); await q.touchscreen.tap(...at(B2, 400, 497)); r2 = await H2('return g'); ok('phone: Back to camp, tapped twice, leaves', r2.st == 'over' && r2.mode == 'p', r2);
  await q.waitForTimeout(900); if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
  await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap goes back to Crate Camp', r2.mode == 'c' && r2.st == 'ready', r2);
  await q.touchscreen.tap(...at(B2, r2.HB.x + r2.HB.w/2, r2.HB.y + r2.HB.h/2)); await q.waitForTimeout(300); c2 = await card(q); ok('phone: How to play fits with three tabs and six campers', c2 && c2.pieces && c2.okVis && c2.tabRow && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1, c2);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

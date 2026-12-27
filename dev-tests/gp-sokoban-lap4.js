// Games Polish, lap 4: Crate Camp (45f). Moons for the 8 Night Camp levels (read from the night fewest-moves records; the fewest possible moves are worked out again here),
// the Moon Cap camper, H opens and closes the card, Tab goes round the card, Next level on the Practice end screen (button and N), nothing paid, an old record file, a reload, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
const optOf = Lv => { const W = Math.max(...Lv.map(r => r.length)), g = Lv.map(r => r.padEnd(W, ' ')), Hh = g.length, wall = [], goal = [], boxes = []; let p = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = g[y][x], i = y*W + x; wall[i] = c == '#'; goal[i] = c == '.' || c == '*' || c == '+'; if (c == '$' || c == '*') boxes.push(i); if (c == '@' || c == '+') p = i; }
  const key = (pp, bs) => pp + '|' + bs.join(','); let q = [[p, boxes.slice().sort((a, b) => a - b)]], d = 0; const seen = new Set([key(...q[0])]);
  while (q.length) { const nq = []; for (const [pp, bs] of q) { if (bs.every(v => goal[v])) return d; for (const dd of [1, -1, W, -W]) { const n = pp + dd; if (wall[n]) continue; let nb = bs; if (bs.includes(n)) { const t = n + dd; if (wall[t] || bs.includes(t)) continue; nb = bs.map(v => v == n ? t : v).sort((a, b) => a - b); } const k = key(n, nb); if (seen.has(k)) continue; seen.add(k); nq.push([n, nb]); } } q = nq; d++; } return -1; };
const OLD = JSON.stringify({bm:{0:1,1:9,2:30,3:14}, bs:777, n:4, pu:21, g:2, nb:{0:15,1:25,2:60}, nn:3, np:30, sk:'scarf', pn:1});
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect();
   return {txt:k.textContent, tag:k.tagName, sh:k.scrollHeight, ch:k.clientHeight, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tot:(c.querySelector('[data-gp=cc-ntot]') || {}).textContent || '',
     nl:[...c.querySelectorAll('[data-nl]')].map(e => e.dataset.open + ':' + e.dataset.best + ':' + e.dataset.moons).join(), sks:[...c.querySelectorAll('[data-sk]')].map(e => e.dataset.sk + e.dataset.open).join(),
     skRow:(() => { const e = [...c.querySelectorAll('[data-sk]')].map(q => q.getBoundingClientRect()); return !e.length || (Math.abs(e[0].top - e[e.length - 1].top) < 2 && Math.abs(e[0].height - e[e.length - 1].height) < 2 && e.every(q => q.width > 46)); })(), skLine:(() => { const e = [...c.querySelectorAll('[data-sk]')].map(q => q.getBoundingClientRect()); return e.length == 8 && e.every(q => Math.abs(q.top - e[0].top) < 2 && Math.abs(q.height - e[0].height) < 2); })()}; });
 const hasCard = q => q.evaluate(() => !!document.querySelector('[data-gp=cc-card]'));
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), saved = () => p.evaluate(`JSON.stringify((${app}.P.saves||{})['sokoban'] || null)`), gdata = () => p.evaluate(`JSON.stringify((${app}.P.gdata||{})['sokoban'] || null)`);
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, kk = nx+','+ny; if (kk in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[kk] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let kk = tx+','+ty; while (prev[kk]) { const [x, y, dx, dy] = prev[kk]; st.unshift([dx, dy]); kk = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 // an old record file (written by 43f) is on the device before the game opens
 await p.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
 await open(p, app);
 let B = await box(p), r = await H('return g'), c;
 ok('an old record file loads as it was and is not rewritten', JSON.stringify(r.rec) == OLD && (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == OLD && !r.recBad && r.look == 'scarf', r.rec);
 const lv2 = await H('return h.lv2()'), opt = lv2.map(optOf); console.log('   fewest possible moves at night', JSON.stringify(opt));
 ok('OPT2 in the game is the true fewest moves of all 12 night levels', lv2.length == 12 && JSON.stringify(opt) == JSON.stringify(r.OPT2), [opt, r.OPT2]);
 ok('3 moons always allow a spare move, 2 moons more than 3', r.N3.every((v, i) => v > r.OPT2[i] && r.N2[i] > v), [r.N3, r.N2]);
 ok('old night records give moons at once: 3, 2, 1 and nothing for unsolved levels', r.moons.join() == '3,2,1,0,0,0,0,0,0,0,0,0' && r.moonN == 6 && r.MOON_NEED == 16, r.moons);
 const t0 = await tix(), l0 = await live(), gd0 = await gdata();
 // H and Tab
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await H('return g'); c = await card(p);
 ok('H opens How to play; the card is still the first thing inside its layer', r.helpOpen && r.helpPage == 0 && c && c.tag == 'DIV' && /never pull/.test(c.txt) && r.foc == '', [r.helpOpen, r.helpPage, c && c.tag]);
 ok('seven campers on one line, Moon Cap closed (16 moons), the page fits', c && c.sks == 'plain1,scarf1,hat0,star0,lamp0,medal0,moon0,fly0' && c.skRow && /16 moons/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:clip(B)});
 const seq = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); const q = await H('return [g.foc, g.fv]'); seq.push(q[0] + (q[1] ? '' : '!')); }
 ok('Tab goes round the card with the ring and skips closed campers', seq.join() == 'cc-tab0,cc-tab1,cc-tab2,sk-plain,sk-scarf,cc-ok,cc-tab0', seq);
 await p.keyboard.press('Shift+Tab'); r = await H('return g'); ok('Shift+Tab goes back round to Got it', r.foc == 'cc-ok' && r.fv, r.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); r = await H('return g');
 ok('Enter on the ringed Plain camper puts it on and keeps the ring', r.helpOpen && r.look == 'plain' && r.foc == 'sk-plain' && r.fv, [r.look, r.foc, r.fv]);
 await p.keyboard.press('Tab'); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space on the Scarf puts it back on', r.look == 'scarf' && r.foc == 'sk-scarf' && r.helpOpen, [r.look, r.foc]);
 await p.keyboard.press('H'); await p.waitForTimeout(150); ok('capital H closes the card and starts nothing', !(await hasCard(p)) && (await H('return g.st')) == 'ready');
 await p.keyboard.press('H'); await p.waitForTimeout(150); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); r = await H('return g'); c = await card(p);
 ok('H again, Tab Tab Enter opens the Night Camp page with the ring on its tab', r.helpOpen && r.helpPage == 1 && r.foc == 'cc-tab1', [r.helpPage, r.foc]);
 ok('the page shows the moons of every level and still fits', c && /Lanterns lit: 3\/12/.test(c.tot) && /Moons: 6\/36/.test(c.tot) && c.nl == '1:15:3,1:25:2,1:60:1,1:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0' && /moon at 20/.test(c.txt) && /moon at 38/.test(c.txt) && /16 of the 36 moons/.test(c.txt) && c.sh <= c.ch + 1 && c.okVis && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 const seq2 = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seq2.push(await H('return g.foc')); }
 ok('Tab on that page: the open night levels, never a closed one, never out of the card', seq2.join() == 'cc-tab2,nl-0,nl-1,nl-2,nl-3,cc-ok,cc-tab0', seq2);
 await p.mouse.click(...at(B, 240, 30)); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape leaves the card first, the game stays open', !(await hasCard(p)) && (await p.evaluate(() => !!window.Arcade._dbg.crate)));
 // a night level by keyboard only: H, Tab to Night 2, Enter
 await p.keyboard.press('h'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); for (let i = 0; i < 3; i++) await p.keyboard.press('Tab'); r = await H('return g.foc'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); r = await H('return g');
 ok('Night 2 started by keyboard only; it is not a save', r.mode == 'n' && r.st == 'play' && r.lvl == 1 && !r.helpOpen && (await H('return h.snapNow()')) === null, [r.mode, r.st, r.lvl]);
 await p.keyboard.press('h'); await p.waitForTimeout(150); ok('H does nothing in the middle of a level', !(await hasCard(p)) && (await H('return g.moves')) == 0);
 if (shot) { await p.waitForTimeout(200); await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); }
 // moons slip away as the moves go by (night 2: 3 moons up to 20 moves, 2 up to 28)
 r = await H('for (let i = 0; i < 21; i++) h.move(i % 2 ? -1 : 1, 0); return h.gp()'); ok('move 21 says 2 moons now', r.moves == 21 && r.pops.includes('2 moons now'), [r.moves, r.pops]);
 r = await H('for (let i = 0; i < 8; i++) h.move(i % 2 ? 1 : -1, 0); return h.gp()'); ok('move 29 says 1 moon now', r.moves == 29 && r.pops.includes('1 moon now'), [r.moves, r.pops]);
 r = await solve(H); ok('solved in more moves than the record: nothing is lowered, no moon banner', r.won && r.rec.nb[1] == 25 && r.moons[1] == 2 && ![r.ban].concat(r.banQ).some(s => /MOONS/.test(s)), [r.rec.nb, r.ban, r.banQ]);
 await p.waitForTimeout(1100); r = await H('return g'); ok('night 3 comes next as before', r.lvl == 2 && r.mode == 'n' && !r.won && r.moves == 0, [r.lvl, r.won]);
 r = await solve(H); const m3 = r.moves, want3 = m3 <= r.N3[2] ? 3 : m3 <= r.N2[2] ? 2 : 1; console.log('   night 3 solved in', m3, 'moves, moons', r.moons[2]);
 ok('night 3 solved better (was 60): the record and the moons rise, a banner says so', r.rec.nb[2] == m3 && r.moons[2] == want3 && want3 > 1 && [r.ban].concat(r.banQ).some(s => s == 'MOONS: ' + want3 + ' OF 3'), [m3, r.moons, r.ban, r.banQ]);
 ok('still no points, tickets, level unlock or save', r.score == 0 && (await tix()) == t0 && (await live()) == l0 && (await gdata()) == gd0 && (await H('return h.snapNow()')) === null, [r.score, await tix(), t0]);
 await p.waitForTimeout(1100); await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); r = await H('return g');
 ok('N twice leaves: the Night Camp end screen', r.st == 'over' && r.mode == 'n', [r.st, r.mode]);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await H('return g'); ok('H on the night end screen opens the Night Camp page', r.helpOpen && r.helpPage == 1, r.helpPage); await p.keyboard.press('h'); await p.waitForTimeout(150);
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space goes back to Crate Camp', r.mode == 'c' && r.st == 'ready', [r.mode, r.st]);
 // the Moon Cap: 15 moons, then one more
 await H('h.set({rec:{nb:{0:15,1:17,2:24,3:41,4:31}}}); return 1'); r = await H('return g'); ok('five perfect night levels are 15 moons, the cap is still closed', r.moonN == 15 && r.look == 'scarf', [r.moonN, r.look]);
 ok('night 6 starts', (await H('return h.night(5)')) === true); r = await solve(H);
 ok('the 16th moon earns the Moon Cap and puts it on', r.moonN >= 16 && r.look == 'moon' && r.newSk == 'Moon Cap' && [r.ban].concat(r.banQ).includes('NEW LOOK: MOON CAP') && r.rec.sk == 'moon', [r.moonN, r.look, r.newSk, r.ban, r.banQ]);
 await p.waitForTimeout(1100); await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(500);
 await p.keyboard.press('h'); await p.waitForTimeout(200); c = await card(p); ok('the card shows the Moon Cap open, the row still on one line, the page fits', c && /moon1,fly0$/.test(c.sks) && /Moon Cap/.test(c.txt) && c.skRow && c.sh <= c.ch + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);
 // Practice: Next level
 ok('practice level 1 starts', (await H('return h.practice(0)')) === true); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); r = await H('return g');
 ok('its end screen offers the next solved level', r.st == 'over' && r.mode == 'p' && r.nextPr == 1, [r.st, r.nextPr]);
 if (shot) await p.screenshot({path:shot.replace('.png','-6.png'), clip:clip(B)});
 await p.keyboard.press('n'); await p.waitForTimeout(200); r = await H('return g'); ok('N plays level 2 in Practice', r.st == 'play' && r.mode == 'p' && r.lvl == 1 && r.moves == 0, [r.st, r.lvl]);
 r = await solve(H); await p.waitForTimeout(900); r = await H('return g'); ok('level 2 solved: next is level 3', r.st == 'over' && r.nextPr == 2, [r.st, r.nextPr]);
 await p.mouse.click(...at(B, r.OB.x + r.OB.w/2, r.OB.y + r.OB.h/2)); await p.waitForTimeout(200); r = await H('return g'); ok('a click on the Next button plays level 3', r.st == 'play' && r.mode == 'p' && r.lvl == 2, [r.st, r.lvl]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900);
 r = await H('return g'); ok('a level left unsolved still offers the next one (level 4)', r.st == 'over' && r.nextPr == 3, [r.st, r.nextPr]);
 await p.keyboard.press('n'); await p.waitForTimeout(200); r = await H('return g'); ok('N plays level 4', r.st == 'play' && r.lvl == 3 && r.mode == 'p', [r.st, r.lvl]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); r = await H('return g'); ok('after the last solved level it goes round to level 1', r.st == 'over' && r.nextPr == 0, [r.st, r.nextPr]);
 ok('Practice and the night paid nothing', (await tix()) == t0 && (await live()) == l0 && (await gdata()) == gd0, [await tix(), t0]);
 await p.keyboard.press(' '); await p.waitForTimeout(500);
 // the normal game as before
 await p.keyboard.press('1'); await p.waitForTimeout(200); r = await H('return g'); ok('the normal game starts at level 1', r.st == 'play' && r.mode == 'c' && r.lvl == 0 && r.score == 0, [r.st, r.mode]);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); r = await H('return g'); ok('level 1 pays what it always paid (430)', r.score == 430 && r.won, r.score);
 await p.waitForTimeout(1100); await p.keyboard.press('ArrowDown'); r = await H('return g'); const snap = await H('return h.snapNow()'), mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|')};
 ok('the save has the same seven fields as before', snap && Object.keys(snap).sort().join() == 'P,lvl,map,moves,score,solved,v' && snap.lvl == 1, snap && Object.keys(snap));
 const recJs = JSON.stringify(r.rec);
 ok('the record file gained no new field', Object.keys(r.rec).sort().join() == Object.keys(JSON.parse(OLD)).sort().join(), Object.keys(r.rec));
 // reload
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, with the moons and the Moon Cap', r.st == 'ready' && r.skip && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.moonN >= 16 && r.look == 'moon' && JSON.stringify(r.rec) == recJs, [r.st, r.skip, r.lvl, r.moves, r.moonN, r.look]);
 await p.keyboard.press('h'); await p.waitForTimeout(200); r = await H('return g'); ok('H over a waiting saved game opens the card and keeps the save', r.helpOpen && r.skip && r.keep, [r.helpOpen, r.skip]);
 await p.keyboard.press('h'); await p.waitForTimeout(150); await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g');
 ok('Space goes on with the saved game', r.st == 'play' && r.mode == 'c' && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map, [r.st, r.lvl, r.moves]);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-crate-rec', '{oops')); await open(p, app); await resume(p); await p.waitForTimeout(500); r = await H('return g');
 ok('a record file that cannot be read: no moons, and it is not written over', r.recBad && r.moonN == 0 && (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == '{oops', [r.recBad, r.moonN]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); ok('still there after the game is closed', (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == '{oops');
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  await q.touchscreen.tap(...at(B2, r2.NB.x + r2.NB.w/2, r2.NB.y + r2.NB.h/2)); await q.waitForTimeout(450); let c2 = await card(q);
  ok('phone: the Night Camp page with moons fits the width, button on screen', c2 && /Moons: 6\/36/.test(c2.tot) && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji && c2.sh <= c2.ch + 1, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
  await q.tap('[data-nl="0"]'); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap starts night 1', r2.mode == 'n' && r2.st == 'play' && r2.lvl == 0, [r2.mode, r2.st]);
  await q.touchscreen.tap(...at(B2, 400, 497)); await q.touchscreen.tap(...at(B2, 400, 497)); await q.waitForTimeout(900); await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500);
  await H2('h.practice(0); h.move(1,0); return 1'); await q.waitForTimeout(900); r2 = await H2('return g'); ok('phone: the Practice end screen has a next level', r2.st == 'over' && r2.mode == 'p' && r2.nextPr == 1, [r2.st, r2.nextPr]);
  if (shot) await q.screenshot({path:shot.replace('.png','-8.png')});
  await q.touchscreen.tap(...at(B2, r2.OB.x + r2.OB.w/2, r2.OB.y + r2.OB.h/2)); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap on Next plays level 2', r2.st == 'play' && r2.mode == 'p' && r2.lvl == 1, [r2.st, r2.lvl]);
  await q.touchscreen.tap(...at(B2, 400, 497)); await q.touchscreen.tap(...at(B2, 400, 497)); await q.waitForTimeout(900); await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500); r2 = await H2('return g');
  await q.touchscreen.tap(...at(B2, r2.HB.x + r2.HB.w/2, r2.HB.y + r2.HB.h/2)); await q.waitForTimeout(300); c2 = await card(q); ok('phone: How to play fits with seven campers on one line', c2 && c2.skLine && c2.okVis && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.sh <= c2.ch + 1, c2);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4));
  await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

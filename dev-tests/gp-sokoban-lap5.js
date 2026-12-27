// Games Polish, lap 5: Crate Camp (47b). DEEP NIGHT: nights 9 to 12 (each checked with the game's solver; their fewest moves are worked out again here), the old 8 nights unchanged,
// the Lantern look still at 8 lanterns, the Firefly camper at 12, fireflies over the deep boards, the night page with 12 buttons, 'perfect' / 'can be' lines, the banner off the top wall of tall levels,
// nothing paid, an old record file, a reload, a record file that cannot be read, Animations off, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
const optOf = Lv => { const W = Math.max(...Lv.map(r => r.length)), g = Lv.map(r => r.padEnd(W, ' ')), Hh = g.length, wall = [], goal = [], boxes = []; let p = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = g[y][x], i = y*W + x; wall[i] = c == '#'; goal[i] = c == '.' || c == '*' || c == '+'; if (c == '$' || c == '*') boxes.push(i); if (c == '@' || c == '+') p = i; }
  const key = (pp, bs) => pp + '|' + bs.join(','); let q = [[p, boxes.slice().sort((a, b) => a - b)]], d = 0; const seen = new Set([key(...q[0])]);
  while (q.length) { const nq = []; for (const [pp, bs] of q) { if (bs.every(v => goal[v])) return d; for (const dd of [1, -1, W, -W]) { const n = pp + dd; if (wall[n]) continue; let nb = bs; if (bs.includes(n)) { const t = n + dd; if (wall[t] || bs.includes(t)) continue; nb = bs.map(v => v == n ? t : v).sort((a, b) => a - b); } const k = key(n, nb); if (seen.has(k)) continue; seen.add(k); nq.push([n, nb]); } } q = nq; d++; } return -1; };
const OLD8 = [[' ######','##    #','#  ## #','# $ $ #','#. @ .#','#######'],['#######','#  .  #','# $#$ #','#  @  #','#  .  #','#######'],['  ##### ','###   # ','#. $# ##','#. $   #','#. $ @ #','########'],['  ######','###    #','#  $## #','# #  . #','#  $ #.#','## @   #',' #######'],['########','#.  #  #','#  $   #','# #$## #','#  $  .#','#@   #.#','########'],['  #####  ','###   ###','#  $ $  #','# #.#.# #','#  $ $  #','###.@.###','  #####  '],['#########','#   #   #','# $ # ..#','# $   . #','# $ #   #','#  @#####','#####    '],['##########','#   ##   #','# $    $ #','#  #..#  #','## #..# ##','#  $  $  #','#   @    #','##########']];
const OLD = JSON.stringify({bm:{0:1,1:9,2:30,3:16}, bs:777, n:4, pu:21, g:2, nb:{0:15,1:25,2:60,3:50,4:40,5:80,6:60,7:75}, nn:8, np:30, sk:'lamp', pn:1});
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect(), sk = [...c.querySelectorAll('[data-sk]')], nl = [...c.querySelectorAll('[data-nl]')];
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent), tot:(c.querySelector('[data-gp=cc-ntot]') || {}).textContent || '',
     nl:nl.map(e => e.dataset.open + ':' + e.dataset.best + ':' + e.dataset.moons + ':' + (e.dataset.deep || 0) + ':' + e.dataset.perfect).join(), nlTxt:nl.map(e => e.textContent), nlFit:nl.every(e => e.scrollWidth <= e.clientWidth + 1), nlRows:new Set(nl.map(e => Math.round(e.getBoundingClientRect().top))).size, nlH:new Set(nl.map(e => Math.round(e.getBoundingClientRect().height))).size,
     sks:sk.map(e => e.dataset.sk + e.dataset.open).join(), skLine:sk.length == 8 && sk.every(e => Math.abs(e.getBoundingClientRect().top - sk[0].getBoundingClientRect().top) < 2 && e.scrollWidth <= e.clientWidth + 1), pl:[...c.querySelectorAll('[data-pl]')].map(e => e.textContent)}; });
 const tix = () => p.evaluate(app+'.state.tickets'), live = () => p.evaluate(app+'.state.liveScore||0'), gdata = () => p.evaluate(`JSON.stringify((${app}.P.gdata||{})['sokoban'] || null)`);
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, kk = nx+','+ny; if (kk in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[kk] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let kk = tx+','+ty; while (prev[kk]) { const [x, y, dx, dy] = prev[kk]; st.unshift([dx, dy]); kk = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 const bans = r => [r.ban].concat(r.banQ);
 await p.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'), c;
 const t0 = await tix(), l0 = await live(), gd0 = await gdata();
 ok('an old record file loads unchanged and is not rewritten', JSON.stringify(r.rec) == OLD && (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == OLD, r.rec);
 ok('the Lantern look earned with 8 lanterns is still worn (it needs 8, not 12)', r.look == 'lamp' && r.nightN == 8 && r.LAMP_NEED == 8 && r.DEEP0 == 8, [r.look, r.nightN]);
 // the levels
 const lv2 = await H('return h.lv2()'), chk = await H('return h.lv2().map(L => { const q = h.solveLv(L); return [q.cr, q.tg, q.sol.path ? q.sol.path.length : 0, L.length, Math.max(...L.map(x => x.length))]; })');
 ok('12 night levels; the first 8 are the old ones, letter for letter', lv2.length == 12 && JSON.stringify(lv2.slice(0, 8)) == JSON.stringify(OLD8), lv2.length);
 ok('every night level: as many crates as circles, the game\'s solver finds a way, none bigger than 10 x 9', chk.every(q => q[0] == q[1] && q[0] > 0 && q[2] > 0 && q[3] <= 9 && q[4] <= 10), chk);
 const opt = lv2.map(optOf); console.log('   fewest moves, worked out here:', opt.join(), ' pushes:', chk.map(q => q[2]).join());
 ok('the fewest moves of all 12 nights match the game\'s numbers', JSON.stringify(opt) == JSON.stringify(r.OPT2) && r.OPT2.length == 12, [opt, r.OPT2]);
 ok('moon limits follow the old rule for the new nights', r.N3.length == 12 && r.N3.every((v, i) => v == Math.ceil(opt[i]*1.1) + 1) && r.N2.every((v, i) => v == Math.ceil(opt[i]*1.5) + 2), [r.N3, r.N2]);
 ok('old moons are counted as before (1 perfect night, the rest by their old limits)', r.moons.slice(0, 8).join() == [15,25,60,50,40,80,60,75].map((v, i) => v <= r.N3[i] ? 3 : v <= r.N2[i] ? 2 : 1).join() && r.moons.slice(8).join() == '0,0,0,0', r.moons);
 // the night page
 await H('h.help(1)'); await p.waitForTimeout(250); c = await card(p);
 ok('the Night Camp page has 12 buttons in two rows of the same height and fits (height and width)', c && c.nlTxt.length == 12 && c.nlRows == 2 && c.nlH == 1 && c.nlFit && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis && !c.emoji, c);
 ok('it says 8/12 lit, night 9 is open, 10 to 12 are locked, the deep four are marked', c && /Lanterns lit: 8\/12/.test(c.tot) && /\/36/.test(c.tot) && c.nl.split(',').slice(8).join() == '1:0:0:1:0,0:0:0:1:0,0:0:0:1:0,0:0:0:1:0', c && [c.tot, c.nl]);
 ok('a perfect night says perfect, a 3-moon night that is not says what it can be, others say the next moon', c && /Best 15perfect/.test(c.nlTxt[0]) && /moon at/.test(c.nlTxt[1]) && c.nl.split(',')[0] == '1:15:3:0:1', c && c.nlTxt);
 ok('the page explains Deep Night and the two looks', c && /Deep Night\. Nights 9 to 12/.test(c.txt) && /8 lanterns earn the Lantern look, all 12 the Firefly look/.test(c.txt) && /16 of the 36 moons/.test(c.txt), c && c.txt.slice(0, 700));
 if (shot) await p.screenshot({path:shot, clip:clip(B)});
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 ok('night 10 cannot start yet', (await H('return h.night(9)')) === false);
 ok('night 9 starts: Deep Night with fireflies', (await H('return h.night(8)')) === true && (r = await H('return g')).mode == 'n' && r.lvl == 8 && r.flies == 7 && r.st == 'play', [r.mode, r.lvl, r.flies]);
 await p.waitForTimeout(400); if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 ok('night 9 is a tall level: the banner lies over the pills, not over the top wall', r.banY == 6 && r.geo.oy < 82 && r.geo.oy > 40, [r.banY, r.geo]);
 // Undo slides back
 await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250); await p.keyboard.press('z'); r = await H('return g');
 ok('Z slides the camper back (it walks backwards) and still counts a move', r.aP && r.P.x == 1 && r.P.y == 1 && r.moves == 2 && r.face.join() == '0,1', [r.aP, r.P, r.moves, r.face]);
 await p.waitForTimeout(250); r = await H('return g'); ok('the slide is over after a moment', !r.aP);
 await H('for (const [dx, dy] of [[0,1],[1,0],[1,0],[1,0],[0,-1],[1,0],[1,0]]) h.move(dx, dy); return 1'); await p.waitForTimeout(250); r = await H('return g'); const crate0 = r.map.join('|');
 await H('h.move(0, 1)'); await p.waitForTimeout(250); const pushed = (await H('return g')).map.join('|') != crate0; await p.keyboard.press('z'); r = await H('return g');
 ok('a push taken back: the crate slides back with the camper, the board is as before', pushed && r.aC && r.aP && r.map.join('|') == crate0, [pushed, r.aC, r.aP, r.P]);
 await p.evaluate(() => { window.Arcade.lowFx = true; }); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(250); await p.keyboard.press('z'); r = await H('return g'); ok('with Animations off Undo snaps as before; the fireflies stand still without an error', !r.aP && !r.aC, [r.aP, r.aC]);
 await p.waitForTimeout(400); await p.evaluate(() => { window.Arcade.lowFx = false; }); await p.keyboard.press('r'); await p.waitForTimeout(150); r = await H('return g'); ok('R starts the night again', r.moves == 0 && r.P.x == 1 && r.P.y == 1, [r.moves, r.P]);
 r = await solve(H); console.log('   night 9 solved in', r.moves, 'moves, moons', r.moons[8]);
 ok('night 9 solved: its lantern, its fewest moves, a banner, the board waits', r.won && r.nightN == 9 && r.rec.nb[8] == r.moves && r.moons[8] >= 1 && bans(r).some(s => /NIGHT 9 DONE.*LANTERN LIT/.test(s)), [r.won, r.nightN, r.rec.nb, bans(r)]);
 ok('no points, tickets, level unlock or save', r.score == 0 && (await tix()) == t0 && (await live()) == l0 && (await gdata()) == gd0 && (await H('return h.snapNow()')) === null, [r.score, await tix(), t0]);
 await p.waitForTimeout(1100); r = await H('return g'); ok('night 10 comes next', r.lvl == 9 && r.mode == 'n' && !r.won && r.moves == 0 && r.flies == 7, [r.lvl, r.won]);
 r = await solve(H); await p.waitForTimeout(1100); r = await solve(H); ok('nights 10 and 11 solved', r.nightN == 11 && r.lvl == 10 && r.look == 'lamp', [r.nightN, r.lvl, r.look]);
 await p.waitForTimeout(7600); r = await solve(H); console.log('   night 12 solved in', r.moves, 'moves');
 ok('night 12 solved: all 12 lit, the Firefly look is earned and put on, the end screen comes', r.nightN == 12 && r.st == 'over' && r.look == 'fly' && r.rec.sk == 'fly' && r.newSk == 'Firefly' && bans(r).includes('NEW LOOK: FIREFLY'), [r.nightN, r.st, r.look, r.newSk, bans(r)]);
 ok('still nothing paid', r.score == 0 && (await tix()) == t0 && (await live()) == l0 && (await gdata()) == gd0, [await tix(), t0]);
 await p.waitForTimeout(900); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)});
 await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space goes back to Crate Camp', r.mode == 'c' && r.st == 'ready' && r.flies == 0, [r.mode, r.st]);
 ok('a small level keeps the banner where it was', r.banY == 46, [r.banY, r.geo]);
 // the card: eight campers
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(p);
 ok('How to play: eight campers on one line, Firefly open, the page fits', c && c.skLine && /fly1$/.test(c.sks) && /Firefly/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && c.okVis, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.click('[data-sk=plain]'); await p.waitForTimeout(150); r = await H('return g'); ok('Plain can be picked', r.look == 'plain', r.look);
 await p.click('[data-sk=fly]'); await p.waitForTimeout(150); r = await H('return g'); ok('and Firefly again', r.look == 'fly' && r.rec.sk == 'fly', r.look);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // Practice page: perfect / can be
 await H('h.help(2)'); await p.waitForTimeout(250); c = await card(p);
 ok('Practice: a perfect level says perfect, a 3-star level that is not says what it can be; the page fits', c && /Best 1 · perfect/.test(c.pl[0]) && /Best 16 · can be 14/.test(c.pl[3]) && /star at/.test(c.pl[2]) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1, c && c.pl);
 await p.keyboard.press('Escape'); await p.waitForTimeout(150);
 // the Lantern and the Deep Night banner for a player who lights the 8th lantern now
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-crate-rec', JSON.stringify({bm:{0:1,1:9,2:30,3:16}, nb:{0:15,1:25,2:60,3:50,4:40,5:80,6:60}, nn:7, sk:'scarf'})));
 await open(p, app); await resume(p); await p.waitForTimeout(400); r = await H('return g'); ok('7 lanterns: no Lantern look yet, night 9 shut', r.nightN == 7 && r.look == 'scarf' && (await H('return h.night(8)')) === false, [r.nightN, r.look]);
 ok('night 8 starts (no fireflies there)', (await H('return h.night(7)')) === true && (await H('return g.flies')) == 0); r = await solve(H);
 ok('the 8th lantern earns the Lantern look as before and says Deep Night is open', r.nightN == 8 && r.look == 'lamp' && r.newSk == 'Lantern' && bans(r).includes('NEW LOOK: LANTERN') && bans(r).some(s => /DEEP NIGHT IS OPEN/.test(s)), [r.look, r.newSk, bans(r)]);
 await p.waitForTimeout(1100); r = await H('return g'); ok('night 9 follows', r.lvl == 8 && r.mode == 'n' && r.flies == 7, [r.lvl]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(900); await p.keyboard.press(' '); await p.waitForTimeout(500);
 // the normal game as before, then a reload
 await p.keyboard.press('1'); await p.waitForTimeout(200); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); r = await H('return g'); ok('level 1 pays what it always paid (430)', r.score == 430 && r.won && r.mode == 'c', r.score);
 await p.waitForTimeout(1100); await p.keyboard.press('ArrowDown'); r = await H('return g'); const snap = await H('return h.snapNow()'), mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|')}, recJs = JSON.stringify(r.rec);
 ok('the save has the same seven fields as before', snap && Object.keys(snap).sort().join() == 'P,lvl,map,moves,score,solved,v' && snap.lvl == 1, snap && Object.keys(snap));
 ok('the record file has no new kind of field', Object.keys(r.rec).every(k => ['bm','bs','n','pu','g','nb','nn','np','sk','pn'].includes(k)), Object.keys(r.rec));
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits, with the lanterns and the look', r.st == 'ready' && r.skip && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.nightN == 8 && r.look == 'lamp' && JSON.stringify(r.rec) == recJs, [r.st, r.skip, r.lvl, r.moves, r.nightN, r.look]);
 await p.keyboard.press(' '); await p.waitForTimeout(200); r = await H('return g'); ok('Space goes on with the saved game', r.st == 'play' && r.mode == 'c' && r.lvl == mid.lvl && r.map.join('|') == mid.map, [r.st, r.lvl]);
 // a record file that cannot be read is left alone
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('wl-crate-rec', '{oops')); await open(p, app); await resume(p); await p.waitForTimeout(500); r = await H('return g');
 ok('a record file that cannot be read: no lanterns, no looks, and it is not written over', r.recBad && r.nightN == 0 && r.look == 'plain' && (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == '{oops', [r.recBad, r.nightN]);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(400); ok('still there after the game is closed', (await p.evaluate(() => localStorage.getItem('wl-crate-rec'))) == '{oops');
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
  await open(q, a2); let B2 = await box(q), r2 = await H2('return g');
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  await q.touchscreen.tap(...at(B2, r2.NB.x + r2.NB.w/2, r2.NB.y + r2.NB.h/2)); await q.waitForTimeout(450); let c2 = await card(q);
  ok('phone: the Night Camp page with 12 nights fits, button on screen', c2 && /Lanterns lit: 8\/12/.test(c2.tot) && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && !c2.emoji && c2.sh <= c2.ch + 1 && c2.sw <= c2.cw + 1 && c2.nlFit, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
  await q.waitForTimeout(200); await q.tap('[data-nl="8"]'); await q.waitForTimeout(300); r2 = await H2('return g');
  ok('phone: a tap on Night 9 starts it', r2.st == 'play' && r2.mode == 'n' && r2.lvl == 8 && r2.flies == 7, [r2.st, r2.mode, r2.lvl]);
  B2 = await box(q); const G = r2.geo; await q.touchscreen.tap(...at(B2, G.ox + (r2.P.x + 1.5)*G.S, G.oy + (r2.P.y + .5)*G.S)); await q.waitForTimeout(250); r2 = await H2('return g');
  ok('phone: a tap beside the camper is one step', r2.moves == 1, [r2.moves, r2.P]);
  if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4)); await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

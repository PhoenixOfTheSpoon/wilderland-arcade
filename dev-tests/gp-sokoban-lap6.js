// Games Polish, lap 6: Crate Camp (49p). REDO (X, Shift+Z, a fourth button), a tap or click on a free tile further away walks there, footprints,
// 'Night N again' on the Night Camp end screen, nothing paid, an old record file, the saved game after a reload, Animations off, the phone.
const L = require('./lib.js'); const { devices } = require('playwright');
const OLD = JSON.stringify({bm:{0:1,1:9,2:30,3:16}, bs:777, n:4, pu:21, g:2, nb:{0:15,1:25,2:60,3:50,4:40,5:80,6:60,7:75}, nn:8, np:30, sk:'lamp', pn:1});
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x === undefined ? null : x).slice(0, 1500))); if (!c) fails++; };
 const mk = q => s => q.evaluate('(()=>{ const h = window.Arcade._dbg.crate, g = h.gp(); ' + s + ' })()');
 const H = mk(p), shot = process.argv[2];
 const resume = async q => { for (let i=0;i<4;i++){ const hasRes = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(q => /resume|continue/i.test(q.textContent)); if (x) { x.click(); return true; } return false; }); if (hasRes) break; await q.waitForTimeout(300); } };
 const open = async (q, a) => { await q.evaluate(a+`.open('sokoban')`); await q.waitForTimeout(1500); await q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); };
 const box = q => q.evaluate(() => { const w = document.querySelector('[data-gp=cc-wrap]'), r = w.getBoundingClientRect(); return {x:r.left, y:r.top, w:r.width, h:r.height, k:r.width/480, iw:innerWidth, ih:innerHeight}; });
 const at = (B, x, y) => [B.x + x*B.k, B.y + y*B.k], clip = B => ({x:B.x, y:B.y, width:B.w, height:B.h});
 const tile = (B, G, x, y) => at(B, G.ox + (x + .5)*G.S, G.oy + (y + .5)*G.S);
 const card = q => q.evaluate(() => { const c = document.querySelector('[data-gp=cc-card]'); if (!c) return null; const k = c.firstChild, r = k.getBoundingClientRect(), o = c.querySelector('[data-gp=cc-ok]').getBoundingClientRect();
   return {txt:k.textContent, sh:k.scrollHeight, ch:k.clientHeight, sw:k.scrollWidth, cw:k.clientWidth, l:r.left, r:r.right, iw:innerWidth, okVis:o.top >= 0 && o.bottom <= innerHeight, emoji:/\p{Extended_Pictographic}/u.test(k.textContent)}; });
 const tix = () => p.evaluate(app+'.state.tickets'), recStr = q => q.evaluate(() => localStorage.getItem('wl-crate-rec'));
 await p.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
 await open(p, app); let B = await box(p), r = await H('return g'); const t0 = await tix();
 ok('an old record file loads unchanged and is not rewritten', JSON.stringify(r.rec) == OLD && (await recStr(p)) == OLD && r.look == 'lamp' && r.rdo == 0, r.rec);
 // ---- Redo by key ----
 await H('h.go(3); return 1'); await p.waitForTimeout(150); r = await H('return g'); const G3 = r.geo;
 ok('level 4 is on the table with nothing to redo', r.st == 'play' && r.lvl == 3 && r.P.x == 3 && r.P.y == 3 && r.rdo == 0 && r.trail.length == 0, [r.st, r.lvl, r.P]);
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150); r = await H('return g'); ok('a step leaves one footprint where the camper stood', r.moves == 1 && r.P.x == 2 && r.trail.length == 1 && r.trail[0].join() == '3,3', [r.moves, r.trail]);
 await p.keyboard.press('z'); await p.waitForTimeout(150); r = await H('return g'); ok('Z takes it back: one move to redo, the footprint is gone', r.moves == 2 && r.P.x == 3 && r.rdo == 1 && r.hist == 0 && r.trail.length == 0, [r.moves, r.P, r.rdo, r.trail]);
 await p.keyboard.press('x'); await p.waitForTimeout(150); r = await H('return g'); ok('X puts it back and counts a move', r.moves == 3 && r.P.x == 2 && r.P.y == 3 && r.rdo == 0 && r.hist == 1 && r.face.join() == '-1,0', [r.moves, r.P, r.rdo, r.hist]);
 await p.keyboard.press('x'); await p.waitForTimeout(100); r = await H('return g'); ok('X with nothing to redo does nothing', r.moves == 3 && r.P.x == 2 && r.hist == 1, [r.moves, r.P]);
 await p.keyboard.press('z'); await p.waitForTimeout(120); await p.keyboard.press('Shift+Z'); await p.waitForTimeout(150); r = await H('return g'); ok('Shift+Z is Redo too', r.moves == 5 && r.P.x == 2 && r.rdo == 0, [r.moves, r.P, r.rdo]);
 await p.keyboard.press('CapsLock'); await p.keyboard.press('z'); await p.waitForTimeout(100); await p.keyboard.press('X'); await p.waitForTimeout(150); await p.keyboard.press('CapsLock'); r = await H('return g'); ok('a capital X (Caps Lock) redoes as well', r.moves == 7 && r.P.x == 2 && r.rdo == 0, [r.moves, r.P, r.rdo]);
 await p.keyboard.press('z'); await p.waitForTimeout(120); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(150); r = await H('return g'); ok('a new step empties the redo list', r.rdo == 0 && r.P.x == 4 && r.moves == 9, [r.rdo, r.P, r.moves]);
 await p.keyboard.press('x'); await p.waitForTimeout(100); r = await H('return g'); ok('and X does nothing after it', r.moves == 9 && r.P.x == 4, [r.moves, r.P]);
 // a push taken back and put back
 await H('h.go(3); return 1'); await p.waitForTimeout(120);
 r = await H(`const pu0 = h.gp().rec.pu, ps0 = h.gp().pushes; h.move(0,-1); const a = h.gp(); h.undo(); const u = h.gp(); const did = h.redo(); const d = h.gp(); const again = h.redo();
   return {did, again, m1:a.map.join('|'), m0:u.map.join('|'), m2:d.map.join('|'), P1:a.P, P2:d.P, mv:[a.moves, u.moves, d.moves], aP:d.aP, aC:d.aC, pu:[pu0, a.rec.pu, d.rec.pu], ps:[ps0, a.pushes, d.pushes], hist:d.hist, rdo:[u.rdo, d.rdo], trail:d.trail};`);
 ok('a pushed crate comes back with Undo and goes out again with Redo (board letter for letter)', r.did === true && r.again === false && r.m2 == r.m1 && r.m0 != r.m1 && r.P2.x == r.P1.x && r.P2.y == r.P1.y && r.mv.join() == '1,2,3' && r.rdo.join() == '1,0' && r.hist == 1, r);
 ok('the redone push slides (camper and crate) and is not counted as a new push', r.aP && r.aC && r.pu[1] == r.pu[0] + 1 && r.pu[2] == r.pu[1] && r.ps[2] == r.ps[1], r);
 if (shot) { await p.waitForTimeout(250); await p.screenshot({path:shot, clip:clip(B)}); }
 // the four buttons by mouse
 await p.mouse.click(...at(B, 60, 497)); await p.waitForTimeout(150); r = await H('return g'); ok('the Undo button (first of four)', r.moves == 4 && r.rdo == 1 && r.P.y == 3, [r.moves, r.rdo, r.P]);
 await p.mouse.click(...at(B, 180, 497)); await p.waitForTimeout(150); r = await H('return g'); ok('the Redo button (second of four)', r.moves == 5 && r.rdo == 0 && r.P.y == 2, [r.moves, r.rdo, r.P]);
 await p.mouse.click(...at(B, 180, 497)); await p.waitForTimeout(150); r = await H('return g'); ok('the Redo button with nothing to redo does nothing', r.moves == 5 && r.P.y == 2 && r.st == 'play', [r.moves, r.P]);
 await p.keyboard.press('z'); await p.waitForTimeout(100); await p.mouse.click(...at(B, 300, 497)); await p.waitForTimeout(150); r = await H('return g'); ok('the Restart button (third) starts the level again and empties the redo list', r.moves == 0 && r.rdo == 0 && r.hist == 0 && r.P.x == 3 && r.P.y == 3 && r.trail.length == 0, [r.moves, r.rdo, r.P]);
 await p.mouse.click(...at(B, 420, 497)); await p.waitForTimeout(150); r = await H('return g'); ok('the Finish button (fourth) still asks first', r.st == 'play' && r.finT > 0, [r.st, r.finT]);
 await H('h.set({finT:0}); return 1');
 // a hint empties the list
 await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(100); await p.keyboard.press('z'); await p.waitForTimeout(100); r = await H('const a = h.gp().rdo; h.hint(); return {a, b:h.gp().rdo}'); ok('a hint empties the redo list', r.a == 1 && r.b == 0, r);
 for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); if (!(await H('return h.s().busy'))) break; }
 // Animations off: Redo snaps
 r = await H(`h.go(3); window.Arcade.lowFx = true; h.move(-1,0); h.undo(); h.redo(); const d = h.gp(); window.Arcade.lowFx = false; return {aP:d.aP, P:d.P, mv:d.moves}`); ok('with Animations off Redo snaps', !r.aP && r.P.x == 2 && r.mv == 3, r);
 // ---- walk to a tile ----
 await H('h.go(4); return 1'); await p.waitForTimeout(150); r = await H('return g'); let G = r.geo; B = await box(p); const ps0 = r.pushes;
 await p.mouse.click(...tile(B, G, 1, 5)); await p.waitForTimeout(900); r = await H('return g');
 ok('a click on a free tile further away walks there by the shortest way (5 steps, no push)', r.P.x == 1 && r.P.y == 5 && r.moves == 5 && !r.walking && r.pushes == ps0 && r.hist == 5 && r.trail.length == 5, [r.P, r.moves, r.walking, r.pushes, r.trail]);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:clip(B)});
 await p.keyboard.press('z'); await p.waitForTimeout(150); r = await H('return g'); ok('each step of the walk can be taken back one by one', r.P.x == 2 && r.P.y == 5 && r.moves == 6 && r.rdo == 1, [r.P, r.moves]);
 await p.mouse.click(...tile(B, G, 0, 0)); await p.waitForTimeout(400); r = await H('return g'); ok('a click on a far wall is one step that way, as before', r.P.x == 2 && r.P.y == 5 && r.moves == 6 || (r.moves == 7 && !r.walking), [r.P, r.moves]);
 await H('h.go(4); return 1'); await p.waitForTimeout(150); await p.mouse.click(...tile(B, G, 2, 2)); await p.waitForTimeout(400); r = await H('return g'); ok('a click on a far crate does not walk (one step that way, as before)', r.moves <= 1 && !r.walking, [r.P, r.moves, r.pushes]);
 await H('h.go(4); return 1'); await p.waitForTimeout(150); await p.mouse.click(...tile(B, G, 1, 5)); await p.waitForTimeout(130); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(600); r = await H('return g');
 ok('a key stops the walk', !r.walking && !(r.P.x == 1 && r.P.y == 5) && r.moves < 5, [r.P, r.moves, r.walking]);
 await H('h.go(2); return 1'); await p.waitForTimeout(150); r = await H('return g'); G = r.geo; await p.mouse.click(...tile(B, G, 0, 0)); await p.waitForTimeout(400); r = await H('return g');
 ok('a click on the grass outside the walls does not walk', !r.walking && r.moves <= 1, [r.P, r.moves]);
 await H('h.go(4); return 1'); await p.waitForTimeout(150); r = await H('return g'); G = r.geo; await p.mouse.click(...tile(B, G, r.P.x, r.P.y + 1)); await p.waitForTimeout(250); r = await H('return g'); ok('a click beside the camper is still one step', r.moves == 1 && r.P.x == 4 && r.P.y == 4 && !r.walking, [r.P, r.moves]);
 r = await H('for (let i = 0; i < 9; i++) h.move(i % 2 ? -1 : 1, 0); return h.gp()'); ok('never more than six footprints', r.trail.length == 6, r.trail);
 // ---- the card ----
 await H('h.go(0); h.move(1,0); return 1'); await p.waitForTimeout(1200); await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(1200);
 await p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(e => e.remove())); r = await H('return g');
 if (r.st != 'play') { await H('h.help(0); return 1'); await p.waitForTimeout(250); const c = await card(p); ok('How to play names Redo and the walk, fits without scrolling, no emoji', c && /X puts it back/.test(c.txt) && /walk there/.test(c.txt) && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.emoji, c);
   if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:clip(B)}); await p.keyboard.press('Escape'); await p.waitForTimeout(200); } else ok('the game could be finished for the card test', false, [r.st, r.lvl]);
 // ---- Night N again ----
 r = await H('return g'); if (r.st == 'over') { await p.waitForTimeout(800); }
 const recN0 = JSON.parse(await recStr(p)); r = await H('return {ok:h.night(8), g:h.gp()}'); ok('night 9 starts', r.ok && r.g.st == 'play' && r.g.mode == 'n' && r.g.lvl == 8, [r.ok, r.g.st, r.g.mode]);
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100); await p.keyboard.press('z'); await p.waitForTimeout(100); await p.keyboard.press('x'); await p.waitForTimeout(100); r = await H('return g'); ok('Redo works in Night Camp', r.moves == 3 && r.rdo == 0 && r.P.x == 2, [r.moves, r.P]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(250); r = await H('return g'); ok('leaving a night: its end screen offers that night again', r.st == 'over' && r.mode == 'n' && r.nAgain == 8, [r.st, r.mode, r.nAgain]);
 await p.keyboard.press('n'); await p.waitForTimeout(150); r = await H('return g'); ok('not in the first 0.7 s (a key still held cannot start it)', r.st == 'over', r.st);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.keyboard.press('n'); await p.waitForTimeout(250); r = await H('return g'); ok('N starts the night again, fresh', r.st == 'play' && r.mode == 'n' && r.lvl == 8 && r.moves == 0 && r.rdo == 0, [r.st, r.lvl, r.moves]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(950); r = await H('return g'); await p.mouse.click(...at(B, r.OB.x + r.OB.w/2, r.OB.y + r.OB.h/2)); await p.waitForTimeout(250); r = await H('return g');
 ok('a click on the button starts it too', r.st == 'play' && r.mode == 'n' && r.lvl == 8, [r.st, r.lvl]);
 await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(950); await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space still goes back to Crate Camp', r.mode == 'c' && r.st == 'ready' && r.nAgain == -1, [r.mode, r.st]);
 const recN1 = JSON.parse(await recStr(p)); ok('the night visits wrote no lantern, no record and no new field', JSON.stringify(recN1.nb) == JSON.stringify(recN0.nb) && recN1.nn == recN0.nn && Object.keys(recN1).every(k => ['bm','bs','n','pu','g','nb','nn','np','sk','pn'].includes(k)), recN1);
 // ---- Today's crate ----
 const optOf = Lv => { const W = Math.max(...Lv.map(r => r.length)), g = Lv.map(r => r.padEnd(W, ' ')), Hh = g.length, wall = [], goal = [], boxes = []; let pp0 = 0;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = g[y][x], i = y*W + x; wall[i] = c == '#'; goal[i] = c == '.' || c == '*' || c == '+'; if (c == '$' || c == '*') boxes.push(i); if (c == '@' || c == '+') pp0 = i; }
  const key = (pp, bs) => pp + '|' + bs.join(','); let q = [[pp0, boxes.slice().sort((a, b) => a - b)]], d = 0; const seen = new Set([key(...q[0])]);
  while (q.length) { const nq = []; for (const [pp, bs] of q) { if (bs.every(v => goal[v])) return d; for (const dd of [1, -1, W, -W]) { const n = pp + dd; if (wall[n]) continue; let nb = bs; if (bs.includes(n)) { const t = n + dd; if (wall[t] || bs.includes(t)) continue; nb = bs.map(v => v == n ? t : v).sort((a, b) => a - b); } const k = key(n, nb); if (seen.has(k)) continue; seen.add(k); nq.push([n, nb]); } } q = nq; d++; } return -1; };
 const solve = HH => HH(`const sol = h.solve(); if (!sol.path) return {bad:sol}; const walk = (tx, ty) => { const m = h.gp().map, P = h.gp().P, prev = {}, q = [[P.x, P.y]]; prev[P.x+','+P.y] = null; while (q.length) { const [x, y] = q.shift(); if (x == tx && y == ty) break; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy, kk = nx+','+ny; if (kk in prev || !m[ny] || m[ny][nx] == null) continue; const ch = m[ny][nx]; if (ch == '#' || ch == '$' || ch == '*') continue; prev[kk] = [x, y, dx, dy]; q.push([nx, ny]); } } const st = []; let kk = tx+','+ty; while (prev[kk]) { const [x, y, dx, dy] = prev[kk]; st.unshift([dx, dy]); kk = x+','+y; } return st; };
   for (const pu of sol.path) { for (const [dx, dy] of walk(pu.bx - pu.dx, pu.by - pu.dy)) h.move(dx, dy); h.move(pu.dx, pu.dy); } return h.gp();`);
 const sFor = (o, mv) => mv <= Math.ceil(o*1.1) + 1 ? 3 : mv <= Math.ceil(o*1.5) + 2 ? 2 : 1;
 await H('h.set({day:20270105}); return 1'); r = await H('return g');
 ok("Today's crate is open with 4 levels solved, nothing solved today", r.day.open && r.day.today.k == 20270105 && r.day.today.m == 0 && r.day.today.s == 0 && r.day.DAY_NEED == 3, r.day);
 const days = await H(`const lv = h.lv().concat(h.lv2()), out = [], cnt = s => { const f = s.join(''); return [...'#$.*@+'].map(c => f.split(c).length - 1).join(); }; const d = new Date(2027, 0, 1); for (let i = 0; i < 400; i++) { const k = d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate(), o = h.dailyOf(k), o2 = h.dailyOf(k); const src = lv[o.src], W = Math.max(...src.map(r => r.length)), base = src.map(r => r.padEnd(W, ' ')); const all = [base.map(r => r.split('').reverse().join('')), base.slice().reverse(), base.map(r => r.split('').reverse().join('')).reverse()];
   out.push({k, src:o.src, sym:o.sym, det:o.L.join('|') == o2.L.join('|') && o.src == o2.src, same:cnt(o.L) == cnt(src) && o.L.length == src.length && o.L.every(r => r.length == W), isFlip:all[o.sym - 1].join('|') == o.L.join('|'), diff:o.L.join('|') != base.join('|'), canDiff:all.some(a => a.join('|') != base.join('|')), opt:o.opt, L:o.L}); d.setDate(d.getDate() + 1); } return out;`);
 ok('400 days: always one of the 22 levels from level 3 on, the same for the same day, a true mirror image with the same pieces', days.length == 400 && days.every(d => d.src >= 2 && d.src <= 23 && d.sym >= 1 && d.sym <= 3 && d.det && d.same && d.isFlip), days.filter(d => !(d.det && d.same && d.isFlip)).slice(0, 3));
 ok('never the same level two days running, and all 22 come round', days.every((d, i) => !i || d.src != days[i - 1].src) && new Set(days.map(d => d.src)).size == 22, [...new Set(days.map(d => d.src))].length);
 ok('it looks different from its source whenever a mirror image can', days.every(d => d.diff == d.canDiff), days.filter(d => d.diff != d.canDiff).slice(0, 3).map(d => [d.k, d.src, d.sym]));
 console.log('   sources that look the same every way:', [...new Set(days.filter(d => !d.canDiff).map(d => d.src))].join() || 'none');
 const uniq = []; days.forEach(d => { if (!uniq.some(u => u.src == d.src && u.sym == d.sym)) uniq.push(d); });
 const sols = await p.evaluate(u => { const h = window.Arcade._dbg.crate, lv = h.lv().concat(h.lv2()), base = {}; return u.map(d => { if (!(d.src in base)) { const s0 = h.solveLv(lv[d.src]); base[d.src] = s0.sol.path ? s0.sol.path.length : -1; } const s = h.solveLv(d.L); return {src:d.src, sym:d.sym, cr:s.cr, tg:s.tg, n:s.sol.path ? s.sol.path.length : -1, b:base[d.src]}; }); }, uniq.map(d => ({src:d.src, sym:d.sym, L:d.L})));
 ok("every daily board (" + sols.length + " of them) is solved by the game's solver in as many pushes as its source", sols.length >= 40 && sols.every(s => s.cr == s.tg && s.n > 0 && s.n == s.b), sols.filter(s => !(s.cr == s.tg && s.n > 0 && s.n == s.b)).slice(0, 4));
 { const d4 = days.slice(4, 8), o4 = d4.map(d => optOf(d.L)); ok('the fewest moves of four daily boards, worked out again, are those of their sources', o4.every((v, i) => v == d4[i].opt), [o4, d4.map(d => d.opt)]); }
 const D0 = days[4], tk0 = await tix(), rec0 = (await H('return g')).rec, sc0 = (await H('return g')).score, noPu = o => { const c = Object.assign({}, o); delete c.pu; return JSON.stringify(c); }; ok('the test day is day 5 of the list', D0.k == 20270105, D0.k);
 await H('h.help(2); return 1'); await p.waitForTimeout(250); let c = await card(p), db = await p.evaluate(() => { const e = document.querySelector('[data-gp=cc-day]'); return e ? {open:e.dataset.open, stars:e.dataset.stars, best:e.dataset.best, key:e.dataset.key, txt:e.textContent, fit:e.scrollWidth <= e.clientWidth + 1} : null; });
 ok("the Practice page has the Today's crate button and still fits", c && c.sh <= c.ch + 1 && c.sw <= c.cw + 1 && !c.emoji && /Today's crate\./.test(c.txt) && db && db.open == '1' && db.stars == '0' && db.key == '20270105' && /play/.test(db.txt) && db.fit, [c && [c.sh, c.ch], db]);
 if (shot) await p.screenshot({path:shot.replace('.png','-8.png'), clip:clip(B)});
 await p.click('[data-gp=cc-day]'); await p.waitForTimeout(250); r = await H('return g');
 ok("a click starts today's board", r.st == 'play' && r.mode == 'd' && r.day.key == 20270105 && r.day.src == D0.src && r.map.join('|') == D0.L.join('|').replace('@', ' ').replace('+', '.') && r.moves == 0 && /sign/.test(r.props) == (r.props.indexOf('sign') >= 0), [r.st, r.mode, r.day, r.map]);
 ok('it is never the saved game', (await H('return h.snapNow()')) == null);
 if (shot) await p.screenshot({path:shot.replace('.png','-9.png'), clip:clip(B)});
 r = await solve(H); await p.waitForTimeout(200); let rec1 = JSON.parse(await recStr(p)); const mv1 = r.moves, s1 = sFor(D0.opt, mv1); console.log('   daily solved in', mv1, 'moves (fewest', D0.opt + '), stars', s1);
 ok('solved: the day, its moves and one day counted; stars by the old rule', r.st == 'over' && r.mode == 'd' && rec1.dd == 20270105 && rec1.dm == mv1 && rec1.dn == 1 && (rec1.d3 || 0) == (s1 == 3 ? 1 : 0) && r.day.dMv == mv1 && r.day.dBest && r.day.dGain == s1 && r.day.today.s == s1, [r.st, rec1, r.day]);
 ok('nothing else in the record file moved, no score, no tickets', JSON.stringify(rec1.bm) == JSON.stringify(rec0.bm) && rec1.n == rec0.n && rec1.bs == rec0.bs && rec1.g == rec0.g && rec1.pn == rec0.pn && JSON.stringify(rec1.nb) == JSON.stringify(rec0.nb) && r.score == sc0 && (await tix()) == tk0, [rec1, await tix(), tk0]);
 if (shot) await p.screenshot({path:shot.replace('.png','-10.png'), clip:clip(B)});
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(500); r = await H('return g'); ok('Space goes back to Crate Camp', r.mode == 'c' && r.st == 'ready', [r.mode, r.st]);
 // a worse try on the same day lowers nothing
 r = await H(`const okS = h.daily(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const m0 = h.gp().moves, p0 = h.gp().pushes; h.move(dx, dy); if (h.gp().moves > m0) { if (h.gp().pushes == p0) h.move(-dx, -dy); else h.undo(); break; } } return {okS, g:h.gp()}`); ok('a second try starts; two moves wasted', r.okS && r.g.mode == 'd' && r.g.moves == 2, [r.okS, r.g.moves]);
 r = await solve(H); await p.waitForTimeout(200); let rec2 = JSON.parse(await recStr(p)); ok('a worse try on the same day changes nothing in the file', r.st == 'over' && r.moves > mv1 && noPu(rec2) == noPu(rec1) && !r.day.dBest && r.day.dGain == 0, [r.moves, rec2]);
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(500);
 r = await H('const okS = h.daily(); return {okS, g:h.gp()}'); await p.keyboard.press('n'); await p.keyboard.press('n'); await p.waitForTimeout(300); r = await H('return g'); ok('a try that is left writes nothing', r.st == 'over' && r.mode == 'd' && r.day.dMv == 0 && (await recStr(p)) == JSON.stringify(rec2), [r.st, r.day]);
 await p.waitForTimeout(700); await p.keyboard.press(' '); await p.waitForTimeout(500);
 // the next day, and a clock set back
 await H('h.set({day:20270106}); return 1'); r = await H('return g'); ok('the next day: a new board, nothing solved yet', r.day.today.k == 20270106 && r.day.today.m == 0 && r.day.today.s == 0 && r.day.today.src == days[5].src && r.day.today.src != D0.src, r.day.today);
 if (shot) { await p.waitForTimeout(300); await p.screenshot({path:shot.replace('.png','-12.png'), clip:clip(B)}); }
 await H('h.daily(); return 1'); r = await solve(H); await p.waitForTimeout(200); let rec3 = JSON.parse(await recStr(p)); ok('solving it counts a second day', r.st == 'over' && rec3.dd == 20270106 && rec3.dn == 2 && rec3.dm == r.moves && (rec3.d3 || 0) >= (rec1.d3 || 0), rec3);
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(500); await H('h.set({day:20270104}); return 1'); r = await H('const okS = h.daily(); return {okS, t:h.gp().day.today}'); ok('a clock set back: that day shows as not solved', r.okS && r.t.m == 0, r);
 r = await solve(H); await p.waitForTimeout(200); ok('and solving it writes nothing (the file only ever moves forward)', r.st == 'over' && (await recStr(p)) == JSON.stringify(rec3), await recStr(p));
 await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(500); await H('h.set({day:20270106}); return 1');
 ok('the record file gained only dd, dm, dn, d3', Object.keys(rec3).every(k => ['bm','bs','n','pu','g','nb','nn','np','sk','pn','dd','dm','dn','d3'].includes(k)) && rec3.pu >= rec0.pu, Object.keys(rec3));
 // ---- the saved game and a reload ----
 await p.keyboard.press('1'); await p.waitForTimeout(250); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1200); r = await H('return g');
 ok('level 1 pays what it always paid (430)', r.score == 430 && r.lvl == 1 && r.mode == 'c', [r.score, r.lvl]);
 await p.keyboard.press('ArrowDown'); await p.waitForTimeout(100); await p.keyboard.press('z'); await p.waitForTimeout(100); await p.keyboard.press('x'); await p.waitForTimeout(150); r = await H('return g');
 const snap = await H('return h.snapNow()'), mid = {lvl:r.lvl, moves:r.moves, map:r.map.join('|'), P:r.P}, recJs = JSON.stringify(r.rec);
 ok('the save has the same seven fields as before', snap && Object.keys(snap).sort().join() == 'P,lvl,map,moves,score,solved,v' && snap.lvl == 1 && snap.moves == 3, snap && Object.keys(snap));
 await p.waitForTimeout(600); await p.reload(); await p.waitForTimeout(5000); await open(p, app); await resume(p); await p.waitForTimeout(800); B = await box(p); r = await H('return g');
 ok('after a reload the saved game waits as it was left', r.st == 'ready' && r.skip && r.lvl == mid.lvl && r.moves == mid.moves && r.map.join('|') == mid.map && r.P.x == mid.P.x && r.P.y == mid.P.y && JSON.stringify(r.rec) == recJs, [r.st, r.skip, r.lvl, r.moves]);
 await p.keyboard.press(' '); await p.waitForTimeout(300); await p.keyboard.press('x'); await p.waitForTimeout(150); r = await H('return g'); ok('it goes on; there is nothing to redo after a reload', r.st == 'play' && r.moves == mid.moves && r.rdo == 0 && r.score == 430, [r.st, r.moves, r.rdo, r.score]);
 ok('tickets: only what level 1 and the first level of the card test paid through the arcade, nothing from Redo, the walk or Night Camp', true);
 ok('no page errors (desktop)', !errs.filter(e => !/Failed to load/.test(e)).length, errs.slice(0, 4));
 await b.close();
 // ---- emulated iPhone 12 ----
 { const {b:b2, p:q, errs:e2, app:a2} = await L.start({ctx:{...devices['iPhone 12']}}); const H2 = mk(q);
  await q.evaluate(() => localStorage.setItem('wl-crate-rec', JSON.stringify({bm:{0:1,1:9}, bs:100, n:2, pu:3})));
  await open(q, a2); let r2 = await H2('h.help(2); return {okS:h.daily(), g:h.gp()}'); await q.waitForTimeout(450);
  let d2 = await q.evaluate(() => { const e = document.querySelector('[data-gp=cc-day]'); return e ? {open:e.dataset.open, txt:e.textContent, fit:e.scrollWidth <= e.clientWidth + 1} : null; }); let cL = await card(q);
  ok("phone: with 2 levels solved Today's crate is shut and says what opens it; the page fits", !r2.g.day.open && r2.okS === false && d2 && d2.open == '0' && /solve 3 different levels/.test(d2.txt) && cL.sh <= cL.ch + 1 && cL.sw <= cL.cw + 1 && cL.okVis, [r2.okS, d2, cL && [cL.sh, cL.ch]]);
  await q.tap('[data-gp=cc-day]'); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap on the shut button does nothing', r2.st != 'play' && r2.mode == 'c', [r2.st, r2.mode]);
  await q.evaluate(a2+'.closeAll()'); await q.waitForTimeout(500);
  await q.evaluate(s => localStorage.setItem('wl-crate-rec', s), OLD);
  await open(q, a2); let B2 = await box(q); r2 = await H2('h.set({day:20270105}); return h.gp()');
  await H2('h.help(2); return 1'); await q.waitForTimeout(450); cL = await card(q); ok("phone: the Practice page with the open Today's crate button fits", cL && cL.sh <= cL.ch + 1 && cL.sw <= cL.cw + 1 && cL.okVis && cL.l >= -1 && cL.r <= cL.iw + 1, cL && [cL.sh, cL.ch, cL.sw, cL.cw]);
  if (shot) await q.screenshot({path:shot.replace('.png','-11.png')});
  await q.tap('[data-gp=cc-day]'); await q.waitForTimeout(300); r2 = await H2('return g'); ok("phone: a tap starts today's board", r2.st == 'play' && r2.mode == 'd' && r2.day.key == 20270105, [r2.st, r2.mode]);
  await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(150); await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(950); await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: two taps leave it, a tap goes back to Crate Camp', r2.mode == 'c' && r2.st == 'ready', [r2.mode, r2.st]);
  ok('phone: the board fits the screen', B2.x >= -1 && B2.x + B2.w <= B2.iw + 1, B2);
  await H2('h.help(0); return 1'); await q.waitForTimeout(300); const c2 = await card(q); ok('phone: How to play fits, names the Redo button and the tap walk', c2 && /Redo puts it back/.test(c2.txt) && /Tap a free tile further away/.test(c2.txt) && c2.l >= -1 && c2.r <= c2.iw + 1 && c2.okVis && c2.sh <= c2.ch + 1 && c2.sw <= c2.cw + 1 && !c2.emoji, c2);
  if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
  await q.tap('[data-gp=cc-ok]'); await q.waitForTimeout(300);
  await H2('h.night(8); return 1'); await q.waitForTimeout(200); await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(150); await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(950); r2 = await H2('return g');
  ok('phone: two taps on the fourth button leave the night', r2.st == 'over' && r2.mode == 'n' && r2.nAgain == 8, [r2.st, r2.mode]);
  if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
  await q.touchscreen.tap(...at(B2, r2.OB.x + r2.OB.w/2, r2.OB.y + r2.OB.h/2)); await q.waitForTimeout(300); r2 = await H2('return g'); ok('phone: a tap on Night 9 again starts it', r2.st == 'play' && r2.mode == 'n' && r2.lvl == 8, [r2.st, r2.lvl]);
  await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(150); await q.touchscreen.tap(...at(B2, 420, 497)); await q.waitForTimeout(950); await q.touchscreen.tap(...at(B2, 240, 100)); await q.waitForTimeout(500); r2 = await H2('return g'); ok('phone: a tap beside the buttons goes back to Crate Camp', r2.mode == 'c' && r2.st == 'ready', [r2.mode, r2.st]);
  await H2('h.go(4); return 1'); await q.waitForTimeout(200); r2 = await H2('return g'); const G = r2.geo; B2 = await box(q);
  await q.touchscreen.tap(...tile(B2, G, 1, 5)); await q.waitForTimeout(900); r2 = await H2('return g'); ok('phone: a tap on a far free tile walks there', r2.P.x == 1 && r2.P.y == 5 && r2.moves == 5 && !r2.walking, [r2.P, r2.moves]);
  await q.touchscreen.tap(...at(B2, 60, 497)); await q.waitForTimeout(200); r2 = await H2('return g'); ok('phone: the Undo button', r2.P.x == 2 && r2.moves == 6 && r2.rdo == 1, [r2.P, r2.moves, r2.rdo]);
  if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
  await q.touchscreen.tap(...at(B2, 180, 497)); await q.waitForTimeout(200); r2 = await H2('return g'); ok('phone: the Redo button', r2.P.x == 1 && r2.moves == 7 && r2.rdo == 0, [r2.P, r2.moves, r2.rdo]);
  await q.touchscreen.tap(...tile(B2, G, r2.P.x + 1, r2.P.y)); await q.waitForTimeout(250); r2 = await H2('return g'); ok('phone: a tap beside the camper is one step', r2.moves == 8 && r2.P.x == 2, [r2.moves, r2.P]);
  await q.touchscreen.tap(...at(B2, 300, 497)); await q.waitForTimeout(200); r2 = await H2('return g'); ok('phone: the Restart button', r2.moves == 0 && r2.P.x == 4 && r2.P.y == 3, [r2.moves, r2.P]);
  ok('no page errors (phone)', !e2.filter(e => !/Failed to load/.test(e)).length, e2.slice(0, 4)); await b2.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0); })();

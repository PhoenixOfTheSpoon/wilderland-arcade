// Games Polish, lap 4: Connect 4 (45e). The Pine Puzzles (six boards won in 3 drops, open after 6 Leaf Puzzles, own progress `pz3`), the drop pips in a puzzle,
// the dusk backdrop, H opens and closes the card on the page of what you are in, Tab / Shift+Tab walk the card with a red ring, Enter presses the ringed button,
// an old record file loads unchanged and is not rewritten, nothing is paid in a puzzle, the save survives a reload, iPhone 12.
const L = require('./lib.js');
// ---- a small solver (the same rules as the game: 7 x 6, four in a row) ----
const K = 7, R = 6;
const low = (g, c) => { for (let r = R - 1; r >= 0; r--) if (!g[r][c]) return r; return -1; };
const win = (g, p, r, c) => { for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) { let n = 1; for (const s of [1,-1]) { let rr = r + dr*s, cc = c + dc*s; while (rr >= 0 && rr < R && cc >= 0 && cc < K && g[rr][cc] == p) { n++; rr += dr*s; cc += dc*s; } } if (n >= 4) return true; } return false; };
const works = (g, m, n) => { const r = low(g, m); if (r < 0) return false; g[r][m] = 1; let res;
  if (win(g, 1, r, m)) res = true; else if (n <= 1) res = false; else { res = true; let any = false; for (let c = 0; c < K && res; c++) { const r2 = low(g, c); if (r2 < 0) continue; any = true; g[r2][c] = 2; if (win(g, 2, r2, c)) res = false; else res = forced(g, n - 1); g[r2][c] = 0; } if (!any) res = false; }
  g[r][m] = 0; return res; };
const forced = (g, n) => { for (let c = 0; c < K; c++) if (works(g, c, n)) return true; return false; };
const sols = (g, n) => [...Array(K).keys()].filter(c => works(g, c, n));
const parse = s => { const bd = [...Array(R)].map(() => Array(K).fill(0)); s.split('/').forEach((col, c) => [...col].forEach((ch, i) => { bd[R-1-i][c] = +ch; })); return bd; };
const sound = s => { const cols = s.split('/'); if (cols.length != K || cols.some(c => c.length > R || /[^12]/.test(c))) return false; const g = parse(s); let a = 0, b = 0; g.forEach(r => r.forEach(v => { if (v == 1) a++; if (v == 2) b++; }));
  if (a != b) return false; for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) if (g[r][c] && win(g, g[r][c], r, c)) return false; return true; };

(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const shot = process.argv[2];
 const noPop = q => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(x => x.remove()));
 const openIt = async (q, a) => { await q.evaluate(a+`.open('connect4')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(300); } await q.waitForTimeout(900); await noPop(q); };
 const hitQ = q => q.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
 const drop = async c => { const h = await hitQ(p); await p.mouse.click(h.x + h.w * (c + .5) / 7, h.y + h.h / 2); };
 const settle = async () => { for (let i = 0; i < 40; i++) { await p.waitForTimeout(250); const s = await G('return {busy:g.busy, done:g.done, turn:g.turn}'); if (s.done || (!s.busy && s.turn == 1)) { await p.waitForTimeout(150); const s2 = await G('return {busy:g.busy, done:g.done, turn:g.turn}'); if (s2.done || (!s2.busy && s2.turn == 1)) return s2; } } return null; };
 const tick = () => p.evaluate(app+'.P.tickets'), saveOf = () => p.evaluate(app+'.P.saves && '+app+'.P.saves.connect4 || null');
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-c4-rec'));
 const cardQ = () => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; const B = c.getBoundingClientRect();
   return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, tabs:[0,1,2].map(i => (c.querySelector('[data-gp=c4-tab'+i+']')||{dataset:{}}).dataset.on).join(''),
     pz:[...c.querySelectorAll('[data-pz]')].map(x => x.dataset.open + x.dataset.done).join(''), pz3:[...c.querySelectorAll('[data-pz3]')].map(x => x.dataset.open + x.dataset.done).join(''),
     lock3:!!c.querySelector('[data-gp=c4-pz3lock]'), badge:(c.querySelector('[data-gp=c4-pz3badge]')||{dataset:{}}).dataset.all, tot3:(c.querySelector('[data-gp=c4-pz3tot]')||{}).textContent || '',
     emoji:/\p{Extended_Pictographic}/u.test(c.textContent), live:c.querySelectorAll('[data-live]').length,
     out:[...c.querySelectorAll('button')].filter(x => { const q = x.getBoundingClientRect(); return q.left < B.left - 1 || q.right > B.right + 1; }).length,
     foc:(() => { const a = document.activeElement; if (!a || !c.contains(a)) return ''; return a.dataset.gp || (a.dataset.pz != null ? 'pz' + a.dataset.pz : a.dataset.pz3 != null ? 'pine' + a.dataset.pz3 : a.dataset.look || a.textContent); })(),
     ring:(() => { const a = document.activeElement; if (!a || !c.contains(a)) return ''; const s = getComputedStyle(a); return s.outlineStyle + ' ' + s.outlineWidth; })()}; };
 const card = () => p.evaluate(cardQ);
 const boardTxt = () => p.evaluate(() => { const bd = document.querySelector('[data-gp=hit]').parentElement; return {line:(bd.querySelector('[data-gp=line]')||{}).textContent || '', rec:(bd.querySelector('[data-gp=rec]')||{}).textContent || '', pips:(bd.querySelector('[data-gp=pz-pips]')||{dataset:{}}).dataset.left, pipsOn:(() => { const x = bd.querySelector('[data-gp=pz-pips]'); return x ? getComputedStyle(x).display : ''; })(), dusk:(bd.querySelector('[data-gp=backdrop]')||{dataset:{}}).dataset.dusk, help:(bd.querySelector('[data-gp=help]')||{}).textContent || '', end:(() => { const e = bd.querySelector('[data-gp=pz-end]'); return e ? {won:e.dataset.won, txt:e.textContent} : null; })()}; });
 const endWait = async () => { for (let i = 0; i < 30; i++) { const t = await boardTxt(); if (t.end) return t.end; await p.waitForTimeout(200); } return null; };
 // play a puzzle to its end with the solver; `first` forces the first column (to try a wrong one)
 const solve = async (n, first) => { for (let i = n; i >= 1; i--) { const g = await G('return g.g'); let c = sols(g, i)[0]; if (i == n && first != null) c = first; if (c == null) c = [...Array(K).keys()].find(x => low(g, x) >= 0); await drop(c); const s = await settle(); if (!s) return 'stuck'; if (s.done) break; } return endWait(); };

 // ---- the six boards themselves ----
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:2, w4:2, l:1, bs:1, look:'leaf', pz:{0:1,1:1,2:1,3:1,4:1}})); });
 const rec0 = await recRaw();
 await openIt(p, app);
 const list = await G('return g.pz3List'), leaf = await G('return g.pzList');
 const s3 = list.map(z => sols(parse(z[0]), 3)), s2 = list.map(z => sols(parse(z[0]), 2));
 ok('6 Pine Puzzles, every board is sound, none is won in 2 drops, exactly one first drop wins in 3', list.length == 6 && list.every(z => z[1] == 3 && sound(z[0])) && s3.every(x => x.length == 1) && s2.every(x => x.length == 0), {s3, s2});
 ok('no Pine board is a Leaf board, no two are the same', new Set(list.map(z => z[0]).concat(leaf.map(z => z[0]))).size == 18 && leaf.length == 12);
 ok('an old record file is read as it is and not rewritten by opening the game', (await recRaw()) === rec0);
 let r = await G('return {pzCount:g.pzCount, pz3Open:g.pz3Open, pz3Count:g.pz3Count, pine:g.pine, w:g.rec.w, look:g.look}');
 ok('five Leaf Puzzles solved: the Pine Puzzles are still shut', r.pzCount == 5 && !r.pz3Open && r.pz3Count == 0 && !r.pine && r.w == 2, r);
 let t = await boardTxt(); ok('the help button names its key on a computer, no pips outside a puzzle', t.help == 'How to play (H)' && t.pipsOn == 'none', t);

 // ---- H and Tab ----
 await p.keyboard.press('h'); await p.waitForTimeout(250); let c = await card();
 ok('H opens How to play (page 1 of 3), the Keys line is there, it fits', c && c.tabs == '100' && /H opens and closes this card/.test(c.txt) && c.sh <= c.ch + 1 && !c.emoji && c.out == 0, c);
 ok('opening the card by key did not rewrite the records', (await recRaw()) === rec0);
 await p.keyboard.press('h'); await p.waitForTimeout(200); ok('H closes it again', !(await card()));
 await p.keyboard.press('H'); await p.waitForTimeout(200); c = await card(); ok('capital H (Caps Lock) opens it too', !!c && c.tabs == '100');
 await p.keyboard.press('Tab'); await p.waitForTimeout(100); c = await card(); ok('Tab puts a red ring on the first tab', c.foc == 'c4-tab0' && /solid 3px/.test(c.ring), c);
 await p.keyboard.press('Tab'); await p.waitForTimeout(100); c = await card(); ok('Tab again: the second tab', c.foc == 'c4-tab1', c.foc);
 await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(100); c = await card(); ok('Shift+Tab goes back and round to Got it', c.foc == 'ok', c.foc);
 { const seen = []; for (let i = 0; i < c.live + 2; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); const q = await card(); seen.push(q.foc); }
   ok('Tab never leaves the card, it skips the discs you do not have, and comes round', seen.every(x => x) && seen[0] == 'c4-tab0' && seen.includes('leaf') && !seen.includes('acorn') && !seen.includes('star') && seen[c.live] == 'c4-tab0', seen); }
 await p.keyboard.press('Enter'); await p.waitForTimeout(250); c = await card();
 ok('Enter on the ringed Puzzles tab opens that page and the ring stays on it', c && c.tabs == '010' && c.foc == 'c4-tab1', c);
 ok('Puzzles page: 12 Leaf boards open, 6 Pine boards shut with a line that says why, it fits', c.pz == '11'.repeat(5) + '10'.repeat(7) && c.pz3 == '00'.repeat(6) && c.lock3 && /Solve 6 Leaf Puzzles to open them \(5 so far\)/.test(c.txt) && /Pine Puzzles solved 0 of 6/.test(c.tot3) && c.sh <= c.ch + 1 && !c.emoji && c.out == 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.evaluate(() => document.querySelector('[data-pz3="0"]').click()); await p.waitForTimeout(400);
 r = await G('return {pz:g.pz, help:g.help}'); ok('a shut Pine board does nothing', r.pz == -1 && r.help, r);
 ok('g.pzGo of a shut Pine board is refused', (await G('return g.pzGo(12)')) === false && (await G('return g.pz')) == -1);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200); ok('Escape closes the card, the game stays open', !(await card()) && (await G('return g.mode')) == 'play');

 // ---- the sixth Leaf Puzzle opens the Pine Puzzles ----
 const tk0 = await tick();
 await G('g.pzGo(5)'); await p.waitForTimeout(700);
 t = await boardTxt(); ok('Leaf puzzle 6: its line, two pips, a day sky', /Puzzle 6 of 12 · win in 2 drops/.test(t.line) && t.pips == '2' && t.pipsOn == 'flex' && t.dusk == '0', t);
 let e = await solve(2); ok('solved: Mushroom and the Pine Puzzles are announced', e && e.won == '1' && /New disc: Mushroom/.test(e.txt) && /The Pine Puzzles are open/.test(e.txt), e);
 r = await G('return {pz3Open:g.pz3Open, pzCount:g.pzCount, saved:JSON.parse(localStorage.getItem("wl-c4-rec"))}'); ok('six Leaf Puzzles: the Pine Puzzles are open; the old fields are as they were', r.pz3Open && r.pzCount == 6 && r.saved.w == 2 && r.saved.w4 == 2 && r.saved.l == 1 && r.saved.bs == 1 && r.saved.look == 'leaf' && r.saved.pz['5'] == 1, r);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(); ok('H over the puzzle end screen opens the Puzzles page; the Pine boards are open now', c && c.tabs == '010' && c.pz3 == '10'.repeat(6) && !c.lock3 && c.sh <= c.ch + 1, c);
 await p.evaluate(() => document.querySelector('[data-pz3="0"]').click()); await p.waitForTimeout(800);
 r = await G('return {pz:g.pz, pine:g.pine, moves:g.moves, turn:g.turn}'); t = await boardTxt();
 ok('Pine puzzle 1 from the card: its line, three pips, the dusk sky, its own tally line', r.pz == 12 && r.pine && r.turn == 1 && /Pine puzzle 1 of 6 · win in 3 drops/.test(t.line) && t.pips == '3' && t.dusk == '1' && t.rec == 'PINE PUZZLES SOLVED 0 OF 6', {r, t});
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}});
 // a wrong first drop
 { const g0 = await G('return g.g'); const right = sols(g0, 3)[0], wrong = [...Array(K).keys()].find(x => x != right && low(g0, x) >= 0);
   await drop(wrong); await settle(); t = await boardTxt(); ok('after one drop two pips are left', t.pips == '2' || !!t.end, t);
   e = await solve(2); if (!e) e = await endWait();
   ok('a wrong first drop: NOT THIS TIME, nothing marked solved', e && e.won == '0' && (await G('return g.pz3Count')) == 0, e);
   await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(700); const g1 = await G('return g.g'); t = await boardTxt();
   ok('Enter (Try again) puts the board back as it was, three pips', JSON.stringify(g1) == JSON.stringify(g0) && t.pips == '3' && !t.end, t); }
 e = await solve(3); r = await G('return {n:g.pz3Count, saved:JSON.parse(localStorage.getItem("wl-c4-rec")), moves:g.moves}');
 ok('Pine puzzle 1 solved against the rival in 3 drops or fewer; it is in `pz3`, the Leaf progress is untouched', e && e.won == '1' && /Pine puzzle 1 · 1 of 6 solved/.test(e.txt) && r.n == 1 && r.saved.pz3['0'] == 1 && Object.keys(r.saved.pz).length == 6 && r.moves <= 3, {e, r});
 t = await boardTxt(); ok('the pips are used up or the win came early; tally line counts', t.rec == 'PINE PUZZLES SOLVED 1 OF 6', t);
 await p.evaluate(() => document.querySelector('[data-gp=pz-next]').click()); await p.waitForTimeout(800);
 ok('Next puzzle goes to Pine puzzle 2', (await G('return g.pz')) == 13);
 for (let i = 1; i < 6; i++) { if ((await G('return g.pz')) != 12 + i) { await G('g.pzGo(' + (12 + i) + ')'); await p.waitForTimeout(700); }
   e = await solve(3); ok('Pine puzzle ' + (i + 1) + ' solved against the rival', e && e.won == '1', e);
   if (i == 5) { ok('the last one says every one is solved and names the badge', /that is every one/.test(e.txt) && /Every Pine Puzzle solved/.test(e.txt), e.txt); if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}}); }
   else { await p.evaluate(() => document.querySelector('[data-gp=pz-next]').click()); await p.waitForTimeout(800); } }
 ok('puzzles paid no tickets and made no save', (await tick()) == tk0 && !(await saveOf()), [await tick(), tk0]);
 await p.evaluate(() => document.querySelector('[data-gp=pz-next]').click()); await p.waitForTimeout(800);
 ok('Next after the last Pine puzzle goes back to Pine puzzle 1', (await G('return g.pz')) == 12);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card();
 ok('H inside a puzzle opens the Puzzles page: 6 of 6, the gold badge, it fits', c && c.tabs == '010' && c.pz3 == '11'.repeat(6) && c.badge == '1' && /solved 6 of 6 · the gold pine badge is yours/.test(c.tot3) && c.sh <= c.ch + 1 && c.out == 0, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.keyboard.press('h'); await p.waitForTimeout(200);
 await p.evaluate(() => document.querySelector('[data-gp=pz-back]').click()); await p.waitForTimeout(800);
 r = await G('return {pz:g.pz, mode:g.mode, moves:g.moves}'); t = await boardTxt(); ok('Back to game: the normal board, day sky, no pips', r.pz == -1 && r.mode == 'play' && t.dusk == '0' && t.pipsOn == 'none' && /WINS 2/.test(t.rec), {r, t});

 // ---- two players: H opens its page ----
 await p.evaluate(() => { [...document.querySelector('[data-gp=hit]').parentElement.querySelectorAll('button')].forEach(x => { if (x.textContent == '2 players') x.click(); }); }); await p.waitForTimeout(600);
 await p.keyboard.press('h'); await p.waitForTimeout(250); c = await card(); ok('H in 2 players opens the Two players page', c && c.tabs == '001' && c.sh <= c.ch + 1, c && c.tabs);
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); /* five since 46v: the Medals tab */ await p.waitForTimeout(100); c = await card(); ok('Tab reaches Back to one player', c.foc == 'c4-twogo', c.foc);
 await p.keyboard.press('Enter'); await p.waitForTimeout(700); ok('Enter presses it: Play again, the card is closed', (await G('return g.mode')) == 'play' && !(await card()));

 // ---- a normal game, the save and a reload ----
 await noPop(p); if ((await G('return g.turn')) != 1) await settle();
 await drop(3); await settle();
 const live = await G('return {g:g.g, moves:g.moves}'); ok('a normal game plays as before (one disc each)', live.moves == 1 && live.g.flat().filter(v => v).length == 2, live.moves);
 await p.keyboard.press('h'); await p.waitForTimeout(200); await p.keyboard.press('ArrowLeft'); await p.keyboard.press(' '); await p.waitForTimeout(500);
 ok('keys under the card do nothing to the board (Space closed the card)', !(await card()) && (await G('return g.moves')) == 1);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = await saveOf(); ok('closing stores the game', r && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1, r);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return {pz:g.pz, g:g.g, moves:g.moves, n:g.pzCount, n3:g.pz3Count, open:g.pz3Open, w:g.rec.w}');
 ok('after a reload: the game is back, 6 Leaf and 6 Pine puzzles still solved', r.pz == -1 && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.n == 6 && r.n3 == 6 && r.open && r.w == 2, r);
 const e1 = errs.filter(x => !/Failed to load resource/.test(x)); ok('no page errors', e1.length == 0, e1.slice(0, 4));
 await b.close();

 // ---- a broken pz3 field never breaks the game; phone ----
 { const ph = await L.start({ctx:{...require('playwright').devices['iPhone 12']}}); const q = ph.p;
   await q.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:4, w4:4, l:0, bs:2, look:'acorn', pz:{0:1,1:1,2:1,3:1,4:1,5:1,6:1}, pz3:'oops'})); });
   await openIt(q, ph.app);
   let z = await q.evaluate(() => { const g = window.Arcade._dbg.c4(); return {n3:g.pz3Count, open:g.pz3Open, look:g.look, help:document.querySelector('[data-gp=help]').textContent}; });
   ok('phone: a record file with a broken `pz3` opens (0 Pine solved, the rest kept); the button has no key name', z.n3 == 0 && z.open && z.look == 'acorn' && z.help == 'How to play', z);
   const fit = await q.evaluate(() => { const bd = document.querySelector('[data-gp=hit]').parentElement, B = bd.getBoundingClientRect(); return [...bd.querySelectorAll('button, [data-gp=rec], [data-gp=line]')].filter(x => { const k = x.getBoundingClientRect(); return k.width && (k.left < B.left - 1 || k.right > B.right + 1); }).length; });
   ok('phone: nothing under the board runs off it', fit == 0, fit);
   await q.evaluate(() => window.Arcade._dbg.c4().helpPg(1)); await q.waitForTimeout(400);
   const c2 = await q.evaluate(cardQ); ok('phone: the Puzzles page fits with both sets, Pine boards open', c2 && c2.pz3 == '10'.repeat(6) && c2.sh <= c2.ch + 1 && c2.out == 0 && !/H opens/.test(c2.txt), c2);
   if (shot) await q.screenshot({path:shot.replace('.png','-5.png')});
   await q.evaluate(() => document.querySelector('[data-pz3="2"]').click()); await q.waitForTimeout(900);
   z = await q.evaluate(() => { const g = window.Arcade._dbg.c4(); const bd = document.querySelector('[data-gp=hit]').parentElement; return {pz:g.pz, line:bd.querySelector('[data-gp=line]').textContent, pips:bd.querySelector('[data-gp=pz-pips]').dataset.left, lineW:bd.querySelector('[data-gp=line]').getBoundingClientRect().right <= bd.getBoundingClientRect().right + 1}; });
   ok('phone: a tap opens Pine puzzle 3 with three pips, its line fits', z.pz == 14 && /Pine puzzle 3 of 6/.test(z.line) && z.pips == '3' && z.lineW, z);
   if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
   const e2 = ph.errs.filter(x => !/Failed to load resource/.test(x)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();

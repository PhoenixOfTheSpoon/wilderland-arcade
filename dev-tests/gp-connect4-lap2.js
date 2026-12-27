// Games Polish, lap 2: Connect 4 (41l). Leaf Puzzles (own progress, no score, never the save), the Mushroom disc, the card's two pages,
// a saved game that cannot be shown is handed back, a broken save is never used and never thrown away, the kept game around the puzzles, reload.
const L = require('./lib.js');
const K = 7, R = 6;
const low = (b, c) => { for (let r = R - 1; r >= 0; r--) if (!b[r][c]) return r; return -1; };
const win = (b, p, r, c) => { for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) { let n = 1; for (const s of [1,-1]) { let rr = r + dr*s, cc = c + dc*s; while (rr >= 0 && rr < R && cc >= 0 && cc < K && b[rr][cc] == p) { n++; rr += dr*s; cc += dc*s; } } if (n >= 4) return true; } return false; };
const wins = (b, p) => { const o = []; for (let c = 0; c < K; c++) { const r = low(b, c); if (r < 0) continue; b[r][c] = p; if (win(b, p, r, c)) o.push(c); b[r][c] = 0; } return o; };
const board = s => { const b = [...Array(R)].map(() => Array(K).fill(0)); s.split('/').forEach((col, c) => [...col].forEach((ch, i) => { b[R-1-i][c] = +ch; })); return b; };
// the first drops that solve a puzzle (k = 1: a winning column; k = 2: a drop after which every rival answer leaves a win, and the rival cannot win first)
const solve = (s, k) => { const b = board(s); if (k == 1) return wins(b, 1); if (wins(b, 1).length) return ['has a win in 1']; const sol = [];
  for (let c = 0; c < K; c++) { const r = low(b, c); if (r < 0) continue; b[r][c] = 1; let ok = !wins(b, 2).length, any = false;
    if (ok) for (let d = 0; d < K; d++) { const r2 = low(b, d); if (r2 < 0) continue; any = true; b[r2][d] = 2; if (!wins(b, 1).length) ok = false; b[r2][d] = 0; if (!ok) break; }
    b[r][c] = 0; if (ok && any) sol.push(c); } return sol; };
const sound = s => { const b = board(s), f = b.flat(), n1 = f.filter(v => v == 1).length, n2 = f.filter(v => v == 2).length; if (s.split('/').length != 7 || s.split('/').some(c => c.length > 6) || n1 != n2) return false;
  for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) if (b[r][c]) { const p = b[r][c]; b[r][c] = 0; const w = (() => { b[r][c] = p; return win(b, p, r, c); })(); if (w) return false; } return true; };
(async()=>{ const {b,p,errs,app} = await L.start({ctx:{viewport:{width:1366,height:800}}});
 let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const shot = process.argv[2];
 const noPop = q => q.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(x => x.remove()));
 const openIt = async (q, a) => { await q.evaluate(a+`.open('connect4')`); await q.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await q.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await q.waitForTimeout(300); } await q.waitForTimeout(900); await noPop(q); };
 const hitQ = q => q.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
 const drop = async c => { const h = await hitQ(p); await p.mouse.click(h.x + h.w * (c + .5) / 7, h.y + h.h / 2); };
 const tick = () => p.evaluate(app+'.P.tickets'), saveOf = () => p.evaluate(app+'.P.saves && '+app+'.P.saves.connect4 || null');
 const fitQ = () => { const bd = document.querySelector('[data-gp=hit]').parentElement, B = bd.getBoundingClientRect(); const bad = [...bd.querySelectorAll('button, select, [data-gp=rec], [data-gp=line], [data-gp=pz-note]')].filter(x => !x.closest('[data-gp=card]')).map(x => { const q = x.getBoundingClientRect(); return q.width && (q.left < B.left - 1 || q.right > B.right + 1 || q.bottom > B.bottom + 1) ? x.textContent.slice(0, 20) : null; }).filter(Boolean); return {bad, txt:bd.textContent}; };
 const cardQ = () => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild; return {txt:c.textContent, sh:k.scrollHeight, ch:k.clientHeight, tab0:(c.querySelector('[data-gp=c4-tab0]')||{dataset:{}}).dataset.on, tab1:(c.querySelector('[data-gp=c4-tab1]')||{dataset:{}}).dataset.on, pz:[...c.querySelectorAll('[data-pz]')].map(x => x.dataset.open + x.dataset.done).join(''), lock:!!c.querySelector('[data-gp=c4-pzlock]'), looks:[...c.querySelectorAll('[data-look]')].map(x => x.dataset.look + x.dataset.have), svgs:c.querySelectorAll('svg').length, emoji:/\p{Extended_Pictographic}/u.test(c.textContent)}; };

 // the puzzle list itself: sound boards, exactly one first drop works
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:1, w4:1, l:1, bs:1, look:'leaf'})); localStorage.removeItem('wl-c4-var'); localStorage.removeItem('wl-c4-mode'); });
 await openIt(p, app);
 const list = await G('return g.pzList');
 const sols = list.map(([s, k]) => solve(s, k));
 ok('12 puzzles, every board is sound (equal discs, no four yet, nothing hangs) and has exactly one first drop that works', list.length == 12 && list.every(z => sound(z[0])) && sols.every(x => x.length == 1 && typeof x[0] == 'number') && list.slice(0, 4).every(z => z[1] == 1) && list.slice(4).every(z => z[1] == 2), sols);

 // locked with 1 win
 let r = await p.evaluate(fitQ);
 ok('the Puzzles button is under the board and everything still fits', r.bad.length == 0 && /Puzzles/.test(r.txt), r.bad);
 await p.click('[data-gp=pz-btn]'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('with 1 win the Puzzles page opens locked and says what opens it', r && r.tab1 == '1' && r.lock && /Win 2 rounds/.test(r.txt) && /1 so far/.test(r.txt) && r.pz == '00'.repeat(12) && !r.emoji, r);
 ok('the locked Puzzles page fits without scrolling', r && r.sh <= r.ch + 1, r && {sh:r.sh, ch:r.ch});
 await p.click('[data-pz="0"]'); await p.waitForTimeout(300);
 ok('a locked puzzle does not start', (await G('return g.pz')) == -1 && (await G('return g.pzGo(0)')) === false);
 // the backdrop: a press that began on the card does not close it
 const cb = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'), k = c.firstChild.getBoundingClientRect(), o = c.getBoundingClientRect(); return {kx:k.left + k.width / 2, ky:k.top + 30, ox:o.left + o.width / 2, oy:o.bottom - 4, kb:k.bottom}; });
 await p.mouse.move(cb.kx, cb.ky); await p.mouse.down(); await p.mouse.move(cb.ox, Math.max(cb.oy, cb.kb + 3)); await p.mouse.up(); await p.waitForTimeout(150);
 ok('a press that began on the card and ended on the backdrop leaves the card open', await p.evaluate(() => !!document.querySelector('[data-gp=card]')));
 await p.keyboard.press('Escape'); await p.waitForTimeout(250);
 ok('Escape closes the card first, the game stays open', !(await p.evaluate(() => !!document.querySelector('[data-gp=card]'))) && (await p.evaluate(app+'.state.game')) == 'connect4');

 // second win opens the puzzles
 await G('g.set([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[2,2,2,0,0,0,0],[1,1,1,0,0,0,1]], 3)'); await p.waitForTimeout(200);
 await drop(3); await p.waitForTimeout(2600);
 r = await G('return {open:g.pzOpen, w:g.rec.w}'); ok('the second win opens the puzzles', r.open && r.w == 2, r);
 await p.evaluate(() => { [...document.querySelectorAll('[data-ov] button')].pop().click(); }); await p.waitForTimeout(500);
 // a game in progress, then into a puzzle
 await drop(1); await p.waitForTimeout(2600);
 const live = await G('return {g:g.g, moves:g.moves, streak:g.streak, snap:g.snapNow()}');
 ok('the save of a running game gained the Connect number and kept its old fields', live.snap && live.snap.n == 4 && live.snap.moves == 1 && live.snap.turn == 1 && live.snap.streak == 1 && JSON.stringify(live.snap.g) == JSON.stringify(live.g), live.snap);
 const t0 = await tick(), rec0 = await G('return JSON.stringify(g.rec)'), sc0 = await p.evaluate(app+'.state.liveScore');
 await p.click('[data-gp=pz-btn]'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('the open Puzzles page: 12 puzzles to pick, none solved, it fits', r && !r.lock && r.pz == '10'.repeat(12) && r.sh <= r.ch + 1 && r.svgs >= 12, r);
 if (shot) await p.screenshot({path:shot.replace('.png','-1.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.click('[data-pz="0"]'); await p.waitForTimeout(700);
 r = await G('return {pz:g.pz, g:g.g, turn:g.turn, moves:g.moves, mode:g.mode, keep:g.keep, K:g.K, N:g.N, snap:g.snapNow()}');
 ok('puzzle 1 shows its own board, your move', r.pz == 0 && JSON.stringify(r.g) == JSON.stringify(board(list[0][0])) && r.turn == 1 && r.moves == 0 && r.K == 7 && r.N == 4, r);
 ok('in a puzzle the save is still the game you left', r.keep && JSON.stringify(r.snap) == JSON.stringify(live.snap), r.snap);
 let d = await p.evaluate(fitQ);
 ok('the puzzle screen: its line, three buttons, the note; the board rows are away; all inside the board', d.bad.length == 0 && /Puzzle 1 of 12 · win in 1 drop/.test(d.txt) && /Back to game/.test(d.txt) && /Start again/.test(d.txt) && /PUZZLES SOLVED 0 OF 12/.test(d.txt) && await p.evaluate(() => getComputedStyle(document.querySelector('[data-gp=vrow]')).display == 'none'), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}});
 // a wrong drop
 const wrong = [0,1,2,3,4,5,6].find(c => c != sols[0][0]);
 await drop(wrong); await p.waitForTimeout(2700);
 d = await p.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); return o && {won:o.dataset.won, txt:o.textContent}; });
 ok('a wrong drop: NOT THIS TIME, nothing is marked solved', d && d.won == '0' && /NOT THIS TIME/.test(d.txt) && /does not win in 1 drop/.test(d.txt) && (await G('return g.pzCount')) == 0, d);
 await p.keyboard.press('Enter'); await p.waitForTimeout(500);
 r = await G('return {g:g.g, moves:g.moves, done:g.done}');
 ok('Enter on that screen puts the board back', !r.done && r.moves == 0 && JSON.stringify(r.g) == JSON.stringify(board(list[0][0])) && !(await p.evaluate(() => !!document.querySelector('[data-gp=pz-end]'))), r);
 // the hint rests in a puzzle
 const hb = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /^\s*hint/i.test(z.textContent) && z.getBoundingClientRect().width); if (x) x.click(); return !!x; }); await p.waitForTimeout(300);
 // the right drop
 await drop(sols[0][0]); await p.waitForSelector('[data-gp=pz-end]'); await p.keyboard.down(' '); await p.keyboard.up(' '); await p.waitForTimeout(450);
 const early = await G('return g.pz');
 d = await p.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); return o && {won:o.dataset.won, txt:o.textContent, rings:document.querySelectorAll('[data-gp=win]').length}; });
 r = await G('return {n:g.pzCount, pz:g.rec.pz, saved:JSON.parse(localStorage.getItem("wl-c4-rec"))}');
 ok('the right drop: SOLVED with four gold rings, saved in the record file next to the old fields', d && d.won == '1' && /SOLVED/.test(d.txt) && /1 of 12 solved/.test(d.txt) && d.rings == 4 && r.n == 1 && r.saved.pz['0'] == 1 && r.saved.w == 2 && r.saved.l == 1, {d, r});
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}});
 ok('a key pressed in the first half second of the end screen does nothing', early == 0 && (await G('return g.pz')) == 0, early);
 await p.waitForTimeout(300); await p.click('[data-gp=pz-next]'); await p.waitForTimeout(700);
 ok('Next puzzle opens puzzle 2', (await G('return g.pz')) == 1);
 // solve 2 to 4 (win in 1)
 for (let i = 1; i < 4; i++) { if ((await G('return g.pz')) != i) { await G('g.pzGo(' + i + ')'); await p.waitForTimeout(600); } await drop(sols[i][0]); await p.waitForTimeout(2300); await p.click('[data-gp=pz-next]'); await p.waitForTimeout(700); }
 ok('puzzles 2 to 4 (across and both slants) are solved by the one drop that works', (await G('return g.pzCount')) == 4 && (await G('return g.pz')) == 4, await G('return g.rec.pz'));
 // a two-drop puzzle: the first drop, the rival answers, the second drop wins
 r = await p.evaluate(fitQ); ok('puzzle 5 says win in 2 drops', /Puzzle 5 of 12 · win in 2 drops/.test(r.txt), r.txt.slice(0, 120));
 const two = async i => { await drop(sols[i][0]); await p.waitForTimeout(3200); const st = await G('return {g:g.g, turn:g.turn, moves:g.moves, done:g.done}'); const w = wins(st.g.map(x => x.slice()), 1); if (st.done || st.turn != 1 || !w.length) return {st, w}; await drop(w[0]); await p.waitForTimeout(2300); return {st, w, end:await p.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); return o && o.dataset.won; })}; };
 d = await two(4);
 ok('puzzle 5: after the right first drop the rival answers once and a winning drop is there; it is solved', d.end == '1' && d.st.moves == 1 && d.st.g.flat().filter(v => v == 2).length == board(list[4][0]).flat().filter(v => v == 2).length + 1, d);
 // a wrong first drop in a two-drop puzzle ends after the second drop or with the rival's four
 await p.click('[data-gp=pz-all2]'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ); ok('All puzzles on the end screen opens the list: five solved', r && r.tab1 == '1' && r.pz == '11'.repeat(5) + '10'.repeat(7), r && r.pz);
 await p.click('[data-pz="5"]'); await p.waitForTimeout(700);
 const w5 = [3,2,4,1,5,0,6].find(c => c != sols[5][0] && low(board(list[5][0]), c) >= 0);
 await drop(w5); await p.waitForTimeout(3200);
 r = await G('return {done:g.done, turn:g.turn, g:g.g}');
 if (!r.done) { const ww = wins(r.g.map(x => x.slice()), 1), c2 = [0,1,2,3,4,5,6].find(c => !ww.includes(c) && low(r.g, c) >= 0); await drop(c2); await p.waitForTimeout(2700); }
 d = await p.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); return o && {won:o.dataset.won, txt:o.textContent}; });
 ok('puzzle 6 with two drops that do not win: NOT THIS TIME, still five solved', d && d.won == '0' && (await G('return g.pzCount')) == 5, d);
 await p.click('[data-gp=pz-again]'); await p.waitForTimeout(500);
 d = await two(5);
 const tot = await p.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); return o && o.textContent; });
 ok('puzzle 6 solved: six in all, the Mushroom disc is named', d.end == '1' && (await G('return g.pzCount')) == 6 && /New disc: Mushroom/.test(tot || ''), {d, tot});
 // the rest by the solver
 for (let i = 6; i < 12; i++) { await G('g.pzGo(' + i + ')'); await p.waitForTimeout(600); d = await two(i); if (d.end != '1') { ok('puzzle ' + (i + 1) + ' solved', false, d); } }
 ok('all twelve puzzles are solvable in the game itself', (await G('return g.pzCount')) == 12, await G('return g.rec.pz'));
 // nothing else moved
 r = await G('return {rec:g.rec, snap:g.snapNow()}'); const recA = JSON.parse(rec0);
 ok('the puzzles gave no tickets, no arcade score, no win, loss or streak, and the kept save is unchanged', (await tick()) == t0 && (await p.evaluate(app+'.state.liveScore')) == sc0 && r.rec.w == recA.w && r.rec.l == recA.l && r.rec.g == recA.g && r.rec.bs == recA.bs && r.rec.w4 == recA.w4 && JSON.stringify(r.snap) == JSON.stringify(live.snap), {r, t0});
 // back to the game
 await p.click('[data-gp=pz-back2]'); await p.waitForTimeout(800);
 r = await G('return {pz:g.pz, g:g.g, moves:g.moves, streak:g.streak, turn:g.turn, keep:g.keep, pend:g.pend}');
 ok('Back to game: the game you left is on the board again, streak and all', r.pz == -1 && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.streak == 1 && r.turn == 1 && !r.keep && !r.pend, r);
 d = await p.evaluate(fitQ); ok('the board rows are back', d.bad.length == 0 && /Connect 4 on 7 x 6/.test(d.txt) && /WINS 2/.test(d.txt), d.txt.slice(0, 100));
 // the Mushroom disc
 await p.click('[data-gp=help]'); await p.waitForTimeout(250);
 r = await p.evaluate(cardQ);
 ok('How to play: seven discs since 46v, the Mushroom is earned, the page fits', r && r.tab0 == '1' && r.looks.join() == 'leaf1,acorn0,pine0,star0,shroom1,clover0,ribbon0' && r.sh <= r.ch + 1 && !r.emoji, r);
 await p.click('[data-look=shroom]'); await p.waitForTimeout(150);
 if (shot) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.click('[data-gp=c4-tab1]'); await p.waitForTimeout(200); r = await p.evaluate(cardQ);
 ok('the tab switches to the Puzzles page: twelve solved', r && r.tab1 == '1' && r.pz == '11'.repeat(12) && /Solved 12 of 12/.test(r.txt) && r.sh <= r.ch + 1, r && r.pz);
 await p.click('[data-gp=ok]'); await p.waitForTimeout(200);
 d = await p.evaluate(() => [...document.querySelectorAll('[data-gp=mark]')].filter(m => m.parentElement.dataset.rc).map(m => m.parentElement.dataset.p + m.dataset.mark).sort());
 ok('the Mushroom is on your discs on the board', (await G('return g.look')) == 'shroom' && d.includes('1shroom') && d.includes('2flower'), d);
 if (shot) await p.screenshot({path:shot.replace('.png','-5.png'), clip:{x:380,y:40,width:610,height:760}});
 // closing inside a puzzle keeps the game; reload
 await G('g.pzGo(2)'); await p.waitForTimeout(600);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = await saveOf(); ok('closing inside a puzzle stores the game you left, not the puzzle', r && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1, r);
 await p.evaluate(app+'.save && '+app+'.save()').catch(()=>{}); await p.waitForTimeout(6500);
 await p.reload(); await p.waitForTimeout(5500);
 await openIt(p, app);
 r = await G('return {pz:g.pz, g:g.g, moves:g.moves, n:g.pzCount, look:g.look, w:g.rec.w}');
 ok('after a reload: the game is back (not a puzzle), twelve solved, the Mushroom still on', r.pz == -1 && JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && r.n == 12 && r.look == 'shroom' && r.w == 2, r);
 // drawn faces in the speech bubble
 { const seen = []; for (const id of ['littletimmy','jimmy','timmy','baubau','thetimmy']) { await G('g.say("' + id + '")'); await p.waitForTimeout(120); seen.push(await p.evaluate(() => { const f = document.querySelector('[data-gp=face]'); return f ? f.dataset.who + ':' + f.querySelectorAll('svg path, svg circle').length + ':' + f.textContent.trim().length : 'none'; })); if (shot) await p.screenshot({path:shot.replace('.png','-f' + seen.length + '.png'), clip:{x:420,y:490,width:540,height:70}}); }
   ok('every rival has a drawn face in the speech bubble, no initials', seen.every(x => /^\w+:[2-9]:0$/.test(x)) && new Set(seen).size == 5, seen); }
 // a saved game that another board cannot show is handed back, and returns with its board
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == '8×8').click(); }); await p.waitForTimeout(800);
 r = await G('return {K:g.K, n:g.g.flat().filter(Boolean).length, pend:g.pend, snap:g.snapNow()}');
 ok('on another board the 7 x 6 game is not shown but still handed back as the save', r.K == 8 && r.n == 0 && r.pend && JSON.stringify(r.snap.g) == JSON.stringify(live.g), r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(800);
 r = await saveOf(); ok('closing on the other board keeps the saved game (it used to be dropped)', r && JSON.stringify(r.g) == JSON.stringify(live.g), r);
 await openIt(p, app);
 r = await G('return {K:g.K, pend:g.pend}'); ok('opened again on 8 x 8: the save still waits', r.K == 8 && r.pend, r);
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == 'Watch AIs').click(); }); await p.waitForTimeout(500);
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == '7×6').click(); }); await p.waitForTimeout(800);
 r = await G('return {mode:g.mode, pend:g.pend, snap:!!g.snapNow()}'); ok('Watch AIs on 7 x 6 does not use the save and does not lose it', r.mode == 'watch' && r.pend && r.snap, r);
 await p.evaluate(() => { [...document.querySelectorAll('button')].find(x => x.textContent == 'Play').click(); }); await p.waitForTimeout(800);
 r = await G('return {g:g.g, moves:g.moves, pend:g.pend, turn:g.turn}');
 ok('back in Play on 7 x 6 the saved game is on the board again', JSON.stringify(r.g) == JSON.stringify(live.g) && r.moves == 1 && !r.pend && r.turn == 1, r);
 // a broken save is never used and never thrown away
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 const bad = {g:[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,1,0,0,0],[0,0,0,0,0,0,0],[0,0,0,7,0,0,0],[0,0,0,'x',0,0,0]], moves:'many', turn:1};
 await p.evaluate(({a, bad}) => { const A = eval(a); A.P = {...A.P, saves:{...A.P.saves, connect4:bad}}; }, {a:app, bad});
 await openIt(p, app);
 r = await G('return {n:g.g.flat().filter(Boolean).length, bad:g.bad, pend:g.pend, snap:g.snapNow(), turn:g.turn}');
 ok('a save that fails the field check is not loaded (clean board) and is handed back as it was', r.n == 0 && r.bad && !r.pend && JSON.stringify(r.snap) == JSON.stringify(bad) && r.turn == 1, r);
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(600);
 ok('closing without playing leaves the broken save where it was', JSON.stringify(await saveOf()) == JSON.stringify(bad));
 await openIt(p, app); await drop(3); await p.waitForTimeout(2600);
 r = await G('return {bad:g.bad, snap:g.snapNow()}'); ok('one drop in a new game and the new game is the save', !r.bad && r.snap && r.snap.moves == 1 && r.snap.n == 4, r);
 // an unreadable record file: puzzles stay locked-safe and nothing is written over
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', '{not json'); });
 await openIt(p, app);
 r = await G('return {open:g.pzOpen, go:g.pzGo(0)}');
 ok('an unreadable record file is left alone (puzzles locked, file untouched)', !r.open && r.go === false && await p.evaluate(() => localStorage.getItem('wl-c4-rec')) == '{not json', r);
 // a broken board choice file no longer breaks the game
 await p.evaluate(app+'.closeAll()'); await p.waitForTimeout(500);
 await p.evaluate(() => { localStorage.setItem('wl-c4-var', JSON.stringify({size:'banana', n:99})); localStorage.setItem('wl-c4-rec', JSON.stringify({w:5, pz:{0:1}})); });
 await openIt(p, app);
 r = await G('return {K:g.K, R:g.R, N:g.N, n:g.pzCount}'); ok('a broken board choice opens 7 x 6 Connect 4', r.K == 7 && r.R == 6 && r.N == 4 && r.n == 1, r);
 const e1 = errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (desktop)', e1.length == 0, e1.slice(0, 4));
 await b.close();
 // a phone with touch
 { const {devices} = require('playwright'); const ph = await L.start({ctx:{...devices['iPhone 12']}}); const q = ph.p;
   await q.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:4, w4:4, pz:{0:1}})); });
   await openIt(q, ph.app);
   const GQ = s2 => q.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s2 + ' })()');
   const tapEl = async sel => { await q.evaluate(s => document.querySelector(s).scrollIntoView({block:'center'}), sel); await q.waitForTimeout(200); const z = await q.evaluate(s => { const x = document.querySelector(s).getBoundingClientRect(); return {x:x.left + x.width / 2, y:x.top + x.height / 2}; }, sel); await q.touchscreen.tap(z.x, z.y); await q.waitForTimeout(350); };
   let t = await q.evaluate(fitQ); ok('phone: the Puzzles button is inside the board', t.bad.length == 0, t.bad);
   await tapEl('[data-gp=pz-btn]');
   t = await q.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, kr = k.getBoundingClientRect(); return {sh:k.scrollHeight, ch:k.clientHeight, in:kr.left >= -1 && kr.right <= innerWidth + 1, n:c.querySelectorAll('[data-pz]').length}; });
   ok('phone: the Puzzles page opens by tap and fits', t && t.n == 12 && t.sh <= t.ch + 1 && t.in, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-6.png')});
   await tapEl('[data-pz="1"]'); await q.waitForTimeout(500);
   t = await q.evaluate(fitQ); ok('phone: puzzle 2 is up and its buttons fit', (await GQ('return g.pz')) == 1 && t.bad.length == 0, t.bad);
   const hq = await (async () => { await q.evaluate(() => document.querySelector('[data-gp=hit]').scrollIntoView({block:'center'})); await q.waitForTimeout(200); return hitQ(q); })();
   await q.touchscreen.tap(hq.x + hq.w * (sols[1][0] + .5) / 7, hq.y + hq.h * .6); await q.waitForTimeout(2300);
   t = await q.evaluate(() => { const o = document.querySelector('[data-gp=pz-end]'); if (!o) return null; const B = o.getBoundingClientRect(); return {won:o.dataset.won, in:[...o.querySelectorAll('button')].every(x => { const z = x.getBoundingClientRect(); return z.left >= B.left - 1 && z.right <= B.right + 1 && z.bottom <= B.bottom + 1; })}; });
   ok('phone: one tap solves puzzle 2, the end screen buttons fit', t && t.won == '1' && t.in && (await GQ('return g.pzCount')) == 2, t);
   if (shot) await q.screenshot({path:shot.replace('.png','-7.png')});
   await tapEl('[data-gp=pz-back2]'); await q.waitForTimeout(500);
   ok('phone: Back to game by tap', (await GQ('return g.pz')) == -1);
   const e2 = ph.errs.filter(e => !/Failed to load resource/.test(e)); ok('no page errors (phone)', e2.length == 0, e2.slice(0, 4));
   await ph.b.close(); }
 console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();

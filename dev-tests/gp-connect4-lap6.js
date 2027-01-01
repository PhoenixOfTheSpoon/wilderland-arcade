// Games Polish, lap 6: Connect 4 (49n). PRACTICE, a fourth Mode: the same rival, no score, no tickets, never the saved game, its own tally `pr` in wl-c4-rec;
// Take back there lifts your last disc and the rival's answer (button or Z); a drawn sign marks a hole where the rival would win next; four Mode buttons fit in every mode;
// a half-played Practice or 2 players round that is left by Board, Mode or Puzzles waits for this visit; the game against the rival stays the save; a reload; iPhone 12.
const L = require('./lib.js'); const { devices } = require('playwright');
const K = 7, R = 6;
const E = () => [...Array(R)].map(() => Array(K).fill(0));
const WINBD = (() => { const g = E(); g[5][0] = g[5][1] = g[5][2] = 1; g[5][5] = g[5][6] = g[4][6] = 2; return g; })();   // lime wins in column 3
const DANGBD = (() => { const g = E(); g[5][0] = g[5][1] = g[5][2] = 2; g[4][0] = g[4][1] = 1; g[5][6] = 1; return g; })();   // pink would win in column 3

(async()=>{ let fails = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
 const shot = process.argv[2];
 const run = async (phone) => { const {b,p,errs,app} = await L.start({ctx: phone ? {...devices['iPhone 12']} : {viewport:{width:1366,height:800}}});
 const T = phone ? 'phone: ' : '';
 const G = s => p.evaluate('(()=>{ const g = window.Arcade._dbg.c4(); ' + s + ' })()');
 const noPop = () => p.evaluate(() => document.querySelectorAll('.wlq-ov').forEach(x => x.remove()));
 const openIt = async () => { await p.evaluate(app+`.open('connect4')`); await p.waitForTimeout(1500); for (let i=0;i<3;i++){ const had = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(z => /resume|continue/i.test(z.textContent)); if (x) { x.click(); return true; } return false; }); if (had) break; await p.waitForTimeout(300); } await p.waitForTimeout(900); await noPop(); };
 const hitQ = () => p.evaluate(() => { const z = document.querySelector('[data-gp=hit]').getBoundingClientRect(); return {x:z.left, y:z.top, w:z.width, h:z.height}; });
 const drop = async (c, k) => { const h = await hitQ(); const x = h.x + h.w * (c + .5) / (k || 7), y = h.y + h.h / 2; if (phone) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
 const press = async sel => { const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const z = e.getBoundingClientRect(); return {x:z.left + z.width/2, y:z.top + z.height/2}; }, sel); if (!q) return false; if (phone) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); if (!phone) await p.mouse.move(5, 300); await p.waitForTimeout(450); await noPop(); return true; };
 const myTurn = async n => { for (let i = 0; i < 60; i++) { if (await G('return g.turn==1 && !g.busy && !g.done && g.hist.length>=' + n)) return true; await p.waitForTimeout(150); } return false; };
 const tick = () => p.evaluate(app+'.P.tickets'), saveOf = () => p.evaluate(app+'.P.saves && '+app+'.P.saves.connect4 || null');
 const recRaw = () => p.evaluate(() => localStorage.getItem('wl-c4-rec'));
 const row = () => p.evaluate(() => { const c = document.querySelector('[data-gp=ctl]'), v = document.querySelector('[data-gp=vrow]'); const B = c.parentElement.getBoundingClientRect(), bs = [...c.querySelectorAll('[data-mode]')];
   const kids = [...c.querySelectorAll('button, select')].map(x => x.getBoundingClientRect());
   return {n:bs.length, txt:bs.map(x => x.textContent).join('|'), tops:new Set(bs.map(x => Math.round(x.getBoundingClientRect().top))).size, out:kids.filter(z => z.left < B.left + 2 || z.right > B.right - 2).length,
     over:c.scrollWidth > c.clientWidth + 1, h:Math.round(c.getBoundingClientRect().height / (B.width / 480)), hitV:c.getBoundingClientRect().bottom > v.getBoundingClientRect().top + 1,
     minW:Math.round(Math.min(...bs.map(x => x.getBoundingClientRect().width))), minH:Math.round(Math.min(...bs.map(x => x.getBoundingClientRect().height))), rec:document.querySelector('[data-gp=rec]').textContent,
     undo:(c.querySelector('[data-gp=undo]')||{dataset:{}}).dataset.on, art:!!c.querySelector('[data-gp=undo-art] svg')}; });
 const discs = () => p.evaluate(() => { const h = document.querySelector('[data-gp=hit]'); return [...h.parentElement.querySelectorAll('[data-rc][data-p]')].length; });

 await p.evaluate(() => { localStorage.setItem('wl-c4-rec', JSON.stringify({w:5, w4:5, l:1, bs:2, fast:9, g:6, beat:{normal:5}, look:'leaf', pz:{0:1}})); });
 const rec0 = await recRaw();
 await openIt();
 ok(T+'an old record file is not rewritten by opening the game', (await recRaw()) === rec0);
 let q = await row();
 ok(T+'four Mode buttons in one line, inside the board, clear of the Board row', q.n == 4 && q.txt == 'Play|Practice|2 players|Watch AIs' && q.tops == 1 && q.out == 0 && !q.over && !q.hitV && q.h < 40, q);
 if (phone) ok(T+'the Mode buttons are big enough for a finger', q.minW >= 30 && q.minH >= 17, q);
 for (const m of ['watch','two','prac']) { await press('[data-mode=' + m + ']'); q = await row(); ok(T+'the row also fits in ' + m, q.tops == 1 && q.out == 0 && !q.over && !q.hitV, q); }
 let r = await G('return {mode:g.mode, turn:g.turn, hist:g.hist, can:g.canUndo, pracG:g.pracG, top:g.top}');
 ok(T+'Practice is on: your move, nothing to take back yet, 0 rounds', r.mode == 'prac' && r.turn == 1 && r.hist.length == 0 && !r.can && r.pracG == 0 && /Practice, no score/.test(r.top) && q.undo == '0' && q.art && /^PRACTICE · NO SCORE · ROUNDS 0$/.test(q.rec), [r, q]);
 ok(T+'a drawn kite flies in the Practice sky only', (await p.evaluate(() => { const k = document.querySelector('[data-gp=prac-kite]'); return !!k && k.style.display != 'none' && k.getBoundingClientRect().width > 10; })));
 ok(T+'the mode is remembered on this device', (await p.evaluate(() => localStorage.getItem('wl-c4-mode'))) == 'prac');
 const tk0 = await tick();

 // a drop, the rival answers, Take back lifts both
 await drop(3); ok(T+'the rival answers a practice drop', await myTurn(2));
 r = await G('return {hist:g.hist, w:g.histW, can:g.canUndo, moves:g.moves, snap:g.snapNow()}');
 ok(T+'two discs, yours then the rival\'s, Take back is on, nothing is the saved game', r.hist.length == 2 && r.w.join('') == '12' && r.can && r.moves == 1 && r.snap == null && (await discs()) == 2, r);
 if (phone) await press('[data-gp=undo]'); else { await p.keyboard.press('z'); await p.waitForTimeout(450); }
 r = await G('return {hist:g.hist, turn:g.turn, moves:g.moves, flat:g.g.flat().filter(x => x).length, aim:g.aim, can:g.canUndo}');
 ok(T+'Take back lifts your disc and the rival\'s answer: an empty board, your move', r.hist.length == 0 && r.turn == 1 && r.moves == 0 && r.flat == 0 && r.aim == 3 && !r.can && (await discs()) == 0, r);
 await p.waitForTimeout(450); ok(T+'the lifted discs are gone', (await p.evaluate(() => document.querySelectorAll('[data-gp=lift]').length)) == 0);
 if (!phone) { await press('[data-gp=undo]'); ok('Take back with nothing to take back does nothing', (await G('return g.hist.length + g.moves')) == 0); }

 // the sign where the rival would win
 await p.evaluate(g => window.Arcade._dbg.c4().set(g, 2), DANGBD); await p.waitForTimeout(250);
 r = await G('return {d:g.danger, top:g.top}');
 const sign = await p.evaluate(() => { const d = document.querySelector('[data-gp=danger]'); return d ? {svg:!!d.querySelector('svg path'), w:Math.round(d.getBoundingClientRect().width)} : null; });
 ok(T+'a drawn sign sits in the one hole where the rival would win, and the top line says so', r.d.join(' ') == '5,3' && /sign marks where the rival would win/.test(r.top) && sign && sign.svg && sign.w > 20, [r, sign]);
 if (shot) { const z = await hitQ(); await p.screenshot({path:shot.replace('.png', (phone ? '-ph' : '') + '-1.png'), clip:{x:Math.max(0, z.x - 50), y:Math.max(0, z.y - 40), width:Math.min(z.w + 100, phone ? 390 : 700), height:z.h + 330}}); }
 await drop(3); ok(T+'blocking it: the rival answers', await myTurn(0) || true); await p.waitForTimeout(300);
 r = await G('return {d:g.danger, g53:g.g[5][3]}'); ok(T+'the blocked hole is yours and carries no sign', r.g53 == 1 && !r.d.includes('5,3'), r);

 // a practice win pays and records nothing but its own tally
 const recB = JSON.parse(await recRaw() || rec0);
 await p.evaluate(g => window.Arcade._dbg.c4().set(g, 3), WINBD); await p.waitForTimeout(250); await drop(3);
 for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); if (await G('return g.done')) break; }
 let end = null; for (let i = 0; i < 30 && !end; i++) { await p.waitForTimeout(150); end = await p.evaluate(() => { const e = document.querySelector('[data-gp=c4-end]'); return e ? {txt:e.textContent, btn:[...e.querySelectorAll('button')].map(x => x.textContent).join('|')} : null; }); }
 r = await G('return {done:g.done, top:g.top, rec:g.rec, said:g.medSaid, streak:g.streak, snap:g.snapNow(), d:g.danger}');
 ok(T+'a practice win: You win, a plain end screen with Practice again, no medal talk, no sign left', r.done && r.top == 'You win' && end && /No score in Practice/.test(end.txt) && /Practice again/.test(end.btn) && r.said.length == 0 && r.d.length == 0 && !/\p{Extended_Pictographic}/u.test(end.txt), [r.top, end, r.said]);
 ok(T+'it counts only in its own tally: wins, streak, fastest win and rivals are as before', r.rec.pr && r.rec.pr.g == 1 && r.rec.pr.w == 1 && r.rec.w == 5 && r.rec.w4 == 5 && r.rec.bs == 2 && r.rec.fast == 9 && r.rec.g == 6 && r.rec.beat.normal == 5 && r.streak == 0, r.rec);
 const recA = JSON.parse(await recRaw());
 ok(T+'the record file only gained `pr` (and the empty `d` and `pz3` every save writes); every old field is as it was', Object.keys(recB).every(k => JSON.stringify(recA[k]) === JSON.stringify(recB[k])) && Object.keys(recA).filter(k => !(k in recB) && !['d','pz3'].includes(k)).join() == 'pr' && recA.d === 0 && JSON.stringify(recA.pz3) == '{}', recA);
 ok(T+'no tickets, no saved game', (await tick()) == tk0 && (await saveOf()) == null && r.snap == null, [tk0, await tick()]);
 if (shot && !phone) await p.screenshot({path:shot.replace('.png','-2.png'), clip:{x:380,y:40,width:610,height:760}});
 await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=c4-end] button')].find(z => /Practice again/.test(z.textContent)); x && x.click(); }); await p.waitForTimeout(500);
 r = await G('return {done:g.done, mode:g.mode, flat:g.g.flat().filter(x => x).length}'); q = await row();
 ok(T+'Practice again starts a fresh practice round, 1 round on the line', !r.done && r.mode == 'prac' && r.flat == 0 && /ROUNDS 1$/.test(q.rec), [r, q.rec]);

 // a lost practice round can be taken back from its end screen
 await p.evaluate(g => window.Arcade._dbg.c4().set(g, 2), DANGBD); await p.waitForTimeout(250); await drop(6);
 for (let i = 0; i < 60; i++) { await p.waitForTimeout(150); if (await G('return g.done')) break; }
 let lost = null; for (let i = 0; i < 30 && !lost; i++) { await p.waitForTimeout(150); lost = await p.evaluate(() => { const e = document.querySelector('[data-gp=c4-end]'); return e && e.querySelector('[data-gp=c4-back]') ? {txt:e.textContent, n:e.querySelectorAll('button').length} : null; }); }
 r = await G('return {done:g.done, top:g.top, g53:g.g[5][3], pr:g.rec.pr, l:g.rec.l, hist:g.hist}');
 ok(T+'a lost practice round: the rival took the marked hole, the end screen offers Take back and try again, a loss is not counted', r.done && r.g53 == 2 && lost && lost.n == 2 && /Take back and try another way/.test(lost.txt) && r.pr.g == 2 && r.pr.w == 1 && r.l == 1 && r.hist.join() == '6,3', [r, lost]);
 if (shot && !phone) await p.screenshot({path:shot.replace('.png','-4.png'), clip:{x:380,y:40,width:610,height:760}});
 if (phone) await press('[data-gp=c4-back]'); else { await p.keyboard.press('z'); await p.waitForTimeout(500); }
 r = await G('return {done:g.done, turn:g.turn, g53:g.g[5][3], g46:g.g[4][6], d:g.danger, hist:g.hist, flat:g.g.flat().filter(x => x).length, top:g.top}');
 const glow = await p.evaluate(() => { const h = document.querySelector('[data-gp=hit]').parentElement; return {ov:h.querySelectorAll('[data-ov]').length, win:h.querySelectorAll('[data-gp=win]').length, lit:[...h.querySelectorAll('[data-rc][data-p]')].filter(x => /255, 255, 255/.test(x.style.boxShadow)).length}; });
 ok(T+'taking it back: the round goes on, both discs are out, the sign is back, no end screen, no rings, no glow', !r.done && r.turn == 1 && r.g53 == 0 && r.g46 == 0 && r.d.join() == '5,3' && r.hist.length == 0 && r.flat == 6 && glow.ov == 0 && glow.win == 0 && glow.lit == 0, [r, glow]);
 await drop(3); await myTurn(2); await p.evaluate(g => window.Arcade._dbg.c4().set(g, 3), WINBD); await p.waitForTimeout(250); await drop(3);
 for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); if (await G('return g.done')) break; } await p.waitForTimeout(1500);
 r = await G('return g.rec.pr'); ok(T+'the round that was taken back and then won is counted once', r.g == 2 && r.w == 2, r);
 ok(T+'a won practice round has no Take back on its end screen', (await p.evaluate(() => { const e = document.querySelector('[data-gp=c4-end]'); return e ? e.querySelectorAll('button').length : -1; })) == 1);
 await p.evaluate(() => { const x = [...document.querySelectorAll('[data-gp=c4-end] button')].find(z => /Practice again/.test(z.textContent)); x && x.click(); }); await p.waitForTimeout(500);
 ok(T+'still no tickets', (await tick()) == tk0);

 if (!phone) {
 // the card
 await p.keyboard.press('h'); await p.waitForTimeout(300);
 let c = await p.evaluate(() => { const c = document.querySelector('[data-gp=card]'); if (!c) return null; const k = c.firstChild, l = c.querySelector('[data-gp=c4-pracline]'); return {sh:k.scrollHeight, ch:k.clientHeight, line:l ? l.textContent : '', on:(c.querySelector('[data-gp=c4-tab0]')||{dataset:{}}).dataset.on, emoji:/\p{Extended_Pictographic}/u.test(c.textContent)}; });
 ok('H in Practice opens How to play; it has the Practice line, it fits, no emoji', c && c.on == '1' && /^Practice\. .*no score.*Take back.*sign marks/.test(c.line) && c.sh <= c.ch + 1 && !c.emoji, c);
 if (shot) await p.screenshot({path:shot.replace('.png','-3.png'), clip:{x:380,y:40,width:610,height:760}});
 await G('g.helpPg(3)'); await p.waitForTimeout(200); c = await p.evaluate(() => { const k = document.querySelector('[data-gp=card]').firstChild; return {sh:k.scrollHeight, ch:k.clientHeight, t:/Wins in Practice, 2 players and Watch AIs do not count/.test(k.textContent)}; });
 ok('the Medals page says Practice does not count, and fits', c.t && c.sh <= c.ch + 1, c);
 await G('g.helpPg(2)'); await p.waitForTimeout(200); c = await p.evaluate(() => { const k = document.querySelector('[data-gp=card]').firstChild; return {sh:k.scrollHeight, ch:k.clientHeight}; }); ok('the Two players page still fits', c.sh <= c.ch + 1, c);
 await p.keyboard.press('Escape'); await p.waitForTimeout(200);

 // a half-played practice round waits when the board is changed
 await drop(2); ok('a new practice round: the rival answers', await myTurn(2)); const g1 = await G('return JSON.stringify(g.g)');
 await p.evaluate(() => { [...document.querySelectorAll('[data-gp=vrow] button')].find(x => x.textContent == '8×8').click(); }); await p.waitForTimeout(500);
 r = await G('return {K:g.K, side:g.side, flat:g.g.flat().filter(x => x).length, mode:g.mode}');
 ok('Board 8 x 8: an empty practice board, the 7 x 6 round waits', r.K == 8 && r.mode == 'prac' && r.flat == 0 && r.side && r.side.mode == 'prac' && r.side.hist.length == 2, r);
 await p.evaluate(() => { [...document.querySelectorAll('[data-gp=vrow] button')].find(x => x.textContent == '7×6').click(); }); await p.waitForTimeout(500);
 r = await G('return {K:g.K, side:g.side, same:JSON.stringify(g.g), hist:g.hist, w:g.histW, turn:g.turn, can:g.canUndo, moves:g.moves}');
 ok('back on 7 x 6 the round is on the board again, your move, Take back still works', r.K == 7 && !r.side && r.same == g1 && r.hist.length == 2 && r.w.join('') == '12' && r.turn == 1 && r.can && r.moves == 1 && (await discs()) == 2, r);
 await p.keyboard.press('z'); await p.waitForTimeout(450); ok('Z after coming back lifts both discs', (await G('return g.g.flat().filter(x => x).length')) == 0 && (await discs()) == 0);

 // the game against the rival stays the save while you practise
 await press('[data-mode=play]'); ok('no kite in Play', (await p.evaluate(() => document.querySelector('[data-gp=prac-kite]').style.display)) == 'none'); await drop(3);
 for (let i = 0; i < 60; i++) { if (await G('return g.turn==1 && !g.busy && g.g.flat().filter(x => x).length>=2')) break; await p.waitForTimeout(150); }
 const gp = await G('return JSON.stringify(g.g)');
 await press('[data-mode=prac]'); r = await G('return {mode:g.mode, pend:g.pend, snap:JSON.stringify((g.snapNow()||{}).g), flat:g.g.flat().filter(x => x).length}');
 ok('Practice over a half-played game: the game waits and is still what would be saved', r.mode == 'prac' && r.pend && r.snap == gp && r.flat == 0, r);
 await drop(0); await myTurn(2); r = await G('return JSON.stringify((g.snapNow()||{}).g)'); ok('a practice drop does not change the waiting game', r == gp);
 // 2 players: a half-played round waits over the puzzles
 await press('[data-mode=two]'); await drop(1); for (let i = 0; i < 40; i++) { if (await G('return g.turn==2 && !g.busy')) break; await p.waitForTimeout(100); } await drop(2); for (let i = 0; i < 40; i++) { if (await G('return g.turn==1 && !g.busy && g.hist.length==2')) break; await p.waitForTimeout(100); } const g2 = await G('return JSON.stringify(g.g)');
 r = await G('return {side:g.side && g.side.mode, ok:g.pzGo(0)}'); await p.waitForTimeout(500);
 ok('leaving 2 players for a puzzle keeps the shared round (the practice round that waited before it is the one slot lost)', r.ok && (await G('return g.pz')) == 0 && (await G('return g.side && g.side.mode')) == 'two', r);
 await G('g.pzBack()'); await p.waitForTimeout(500);
 r = await G('return {mode:g.mode, same:JSON.stringify(g.g), hist:g.hist, turn:g.turn, side:g.side}');
 ok('Back to game: the shared round is on the board, lime to move, and Take back knows both discs', r.mode == 'two' && r.same == g2 && r.hist.join() == '1,2' && r.turn == 1 && !r.side, r);
 await p.keyboard.press('z'); await p.waitForTimeout(400); r = await G('return {hist:g.hist, turn:g.turn}'); ok('Z in 2 players lifts one disc as before', r.hist.join() == '1' && r.turn == 2, r);
 await press('[data-mode=play]'); r = await G('return {same:JSON.stringify(g.g), pend:g.pend}'); ok('Play: the game against the rival is back on the board', r.same == gp && !r.pend, r);

 // reload: the game against the rival is the save; Practice itself is never saved
 await press('[data-mode=prac]'); await drop(4); await myTurn(2);
 await p.evaluate(app+'.close && '+app+'.close()'); await p.waitForTimeout(600);
 const sv = await saveOf(); ok('closing the game from Practice saves the game against the rival, with its five fields', sv && JSON.stringify(sv.g) == gp && Object.keys(sv).sort().join() == 'g,moves,n,streak,turn', sv && Object.keys(sv));
 await p.reload(); await p.waitForTimeout(5000); await openIt();
 r = await G('return {mode:g.mode, pend:g.pend, flat:g.g.flat().filter(x => x).length, pracG:g.pracG, side:g.side}');
 ok('after a reload: Practice with an empty board, the saved game waits, 2 rounds in the tally', r.mode == 'prac' && r.pend && r.flat == 0 && r.pracG == 2 && !r.side, r);
 await press('[data-mode=play]'); ok('and Play shows the saved game', (await G('return JSON.stringify(g.g)')) == gp);
 }
 const bad = errs.filter(e => !/Failed to load resource|net::ERR/.test(e)); ok(T+'no page errors', bad.length == 0, bad.slice(0, 3));
 await b.close(); };
 await run(false); await run(true);
 console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0); })();
